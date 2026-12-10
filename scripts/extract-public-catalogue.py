#!/usr/bin/env python3
"""Read-only public NAMeless product/content extraction and local asset downloader."""
from __future__ import annotations

import argparse
import concurrent.futures
import csv
import hashlib
import html
import json
import mimetypes
import os
import re
import shutil
import struct
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / 'data' / 'migration'
SOURCE = 'https://namelessdenim.in'
UA = 'Mozilla/5.0 (compatible; NAMelessCatalogMigration/1.0; public-catalogue-only)'
THREAD_LOCAL = threading.local()


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')


def fit_candidates(product: dict) -> list[str]:
    """Source-text candidates only; never imply owner-verified fit taxonomy."""
    text = ' '.join([
        str(product.get('name') or ''), str(product.get('slug') or ''),
        ' '.join(str(tag.get('name') or '') for tag in product.get('sourceTags') or []),
        ' '.join(str(attr.get('name') or '') + ' ' + ' '.join(str(term.get('name') or '') for term in attr.get('terms') or []) for attr in product.get('attributes') or []),
    ]).lower().replace('_', ' ').replace('-', ' ')
    rules = [('wide-leg', r'wide\s+leg'), ('bootcut', r'boot\s*cut'), ('carpenter', r'carpenter'),
             ('barrel', r'barrel'), ('baggy', r'baggy'), ('cargo', r'cargo'), ('relaxed', r'relax(?:ed)?\s+fit'),
             ('loose', r'loose\s+fit'), ('regular', r'regular\s+fit'), ('straight', r'straight\s+fit'), ('utility', r'utility')]
    return [name for name, pattern in rules if re.search(pattern, text)]


def request(url: str, timeout: int = 45, binary: bool = False):
    if not url.startswith(('https://namelessdenim.in/', 'https://www.namelessdenim.in/')):
        raise ValueError(f'Refusing non-source URL: {url}')
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
            with urllib.request.urlopen(req, timeout=timeout) as response:
                body = response.read()
                return body if binary else (body.decode('utf-8', 'replace'), dict(response.headers.items()), response.status)
        except urllib.error.HTTPError as error:
            if error.code in (403, 404, 410):
                return None if binary else ('', {}, error.code)
            last = error
            if error.code == 429 or error.code >= 500:
                time.sleep(min(2 ** attempt, 8))
                continue
            raise
        except (TimeoutError, urllib.error.URLError) as error:
            last = error
            time.sleep(min(2 ** attempt, 8))
    raise RuntimeError(f'Could not retrieve {url}: {last}')


def json_get(url: str):
    text, headers, status = request(url)
    if status != 200:
        raise RuntimeError(f'Public endpoint returned HTTP {status}: {url}')
    return json.loads(text), headers


class ElementCollector(HTMLParser):
    def __init__(self, predicate):
        super().__init__(convert_charrefs=False)
        self.predicate = predicate
        self.depth = 0
        self.items: list[dict] = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if self.current is None and self.predicate(tag, attrs):
            self.current = {'tag': tag, 'depth': 1, 'html': [self.get_starttag_text()], 'text': []}
        elif self.current is not None:
            self.current['html'].append(self.get_starttag_text())
            if tag not in {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}:
                self.current['depth'] += 1

    def handle_startendtag(self, tag, attrs):
        if self.current is not None:
            self.current['html'].append(self.get_starttag_text())

    def handle_endtag(self, tag):
        if self.current is None:
            return
        if self.current['depth'] == 1 and tag == self.current['tag']:
            self.items.append({'html': ''.join(self.current['html']), 'text': ''.join(self.current['text'])})
            self.current = None
            return
        self.current['html'].append(f'</{tag}>')
        self.current['depth'] -= 1

    def handle_data(self, data):
        if self.current is not None:
            self.current['html'].append(data)
            self.current['text'].append(data)

    def handle_entityref(self, name):
        if self.current is not None:
            raw = f'&{name};'
            self.current['html'].append(raw)
            self.current['text'].append(html.unescape(raw))

    def handle_charref(self, name):
        if self.current is not None:
            raw = f'&#{name};'
            self.current['html'].append(raw)
            self.current['text'].append(html.unescape(raw))


def collect_html(source: str, predicate):
    parser = ElementCollector(predicate)
    parser.feed(source)
    return parser.items


def classes(attrs):
    return set((attrs.get('class') or '').split())


def clean_text(source: str) -> str:
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]*>', ' ', source))).strip()


def cents_to_decimal(raw, minor_unit=2):
    if raw is None or raw == '':
        return None
    try:
        value = int(raw)
        unit = 10 ** int(minor_unit)
        return f'{value // unit}.{value % unit:0{int(minor_unit)}d}'
    except (TypeError, ValueError):
        return None


def parse_dimensions(data: bytes, mime: str):
    if data.startswith(b'\x89PNG\r\n\x1a\n') and len(data) >= 24:
        return struct.unpack('>II', data[16:24])
    if data.startswith((b'GIF87a', b'GIF89a')) and len(data) >= 10:
        return struct.unpack('<HH', data[6:10])
    if data.startswith(b'RIFF') and data[8:12] == b'WEBP':
        kind = data[12:16]
        if kind == b'VP8X' and len(data) >= 30:
            return (1 + int.from_bytes(data[24:27], 'little'), 1 + int.from_bytes(data[27:30], 'little'))
        if kind == b'VP8L' and len(data) >= 25:
            b0, b1, b2, b3 = data[21:25]
            return (1 + (((b1 & 0x3F) << 8) | b0), 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6)))
    if data.startswith(b'\xff\xd8'):
        i = 2
        while i < len(data) - 9:
            if data[i] != 0xFF:
                i += 1
                continue
            while i < len(data) and data[i] == 0xFF:
                i += 1
            marker = data[i]
            i += 1
            if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
                continue
            if i + 2 > len(data):
                break
            length = int.from_bytes(data[i:i + 2], 'big')
            if marker in {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF} and i + 7 <= len(data):
                return (int.from_bytes(data[i + 5:i + 7], 'big'), int.from_bytes(data[i + 3:i + 5], 'big'))
            i += length
    return None


def detect_mime(data: bytes, header: str | None):
    if data.startswith(b'\xff\xd8\xff'):
        return 'image/jpeg', '.jpg'
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'image/png', '.png'
    if data.startswith((b'GIF87a', b'GIF89a')):
        return 'image/gif', '.gif'
    if data.startswith(b'RIFF') and data[8:12] == b'WEBP':
        return 'image/webp', '.webp'
    if len(data) > 12 and data[4:8] == b'ftyp' and data[8:12] in (b'avif', b'avis'):
        return 'image/avif', '.avif'
    if data.startswith(b'BM'):
        return 'image/bmp', '.bmp'
    mime = (header or '').split(';')[0].strip().lower()
    if mime.startswith('image/'):
        return mime, mimetypes.guess_extension(mime) or '.img'
    raise ValueError('Downloaded response is not a recognized image format')


def fetch_image(url: str):
    data = request(url, timeout=60, binary=True)
    if not data:
        raise ValueError('Empty image response')
    # A second request is avoided: download helper returns bytes; MIME is checked using signatures.
    mime, extension = detect_mime(data, None)
    return data, mime, extension, parse_dimensions(data, mime), hashlib.sha256(data).hexdigest()


def safe_slug(value: str):
    return re.sub(r'[^a-zA-Z0-9._-]+', '-', value).strip('-').lower() or 'asset'


def parse_variations(product_page: str):
    match = re.search(r'data-product_variations="(.*?)"', product_page, flags=re.S)
    if not match:
        return [], False
    try:
        raw = json.loads(html.unescape(match.group(1)))
    except json.JSONDecodeError:
        return [], False
    results = []
    for item in raw:
        attrs = item.get('attributes') or {}
        size = next((v for k, v in attrs.items() if 'size' in k.lower()), None)
        stock = 'in-stock' if item.get('is_in_stock') is True else ('out-of-stock' if item.get('is_in_stock') is False else 'unknown')
        results.append({
            'sourceVariantId': item.get('variation_id'), 'sku': item.get('sku') or None,
            'attributes': attrs, 'size': size, 'observedPriceInr': item.get('display_price'),
            'observedRegularPriceInr': item.get('display_regular_price'), 'currency': 'INR',
            'availabilityAtExtraction': stock, 'availabilityText': clean_text(item.get('availability_html') or ''),
            'purchasableAtExtraction': item.get('is_purchasable') if isinstance(item.get('is_purchasable'), bool) else None,
            'visibleAtExtraction': item.get('variation_is_visible') if isinstance(item.get('variation_is_visible'), bool) else None,
            'variationDescriptionHtml': item.get('variation_description') or '',
            'imageUrl': (item.get('image') or {}).get('full_src') or (item.get('image') or {}).get('url') or None,
            'verificationStatus': 'source-observed-pending-owner-confirmation',
            'inventoryVerificationStatus': 'pending-current-inventory-confirmation',
        })
    return results, True


def html_image_urls(source: str):
    items = collect_html(source, lambda tag, attrs: tag == 'img')
    urls = []
    for item in items:
        # The custom collector does not preserve attrs; use separate parser below instead.
        pass
    class ImageParser(HTMLParser):
        def __init__(self): super().__init__(); self.rows=[]
        def handle_starttag(self, tag, attrs):
            if tag == 'img':
                a=dict(attrs); url=a.get('data-src') or a.get('src')
                if url and 'wp-content/uploads/' in url:
                    self.rows.append({'url': urllib.parse.urljoin(SOURCE, url), 'alt': a.get('alt') or '', 'title': a.get('title') or ''})
    parser=ImageParser(); parser.feed(source)
    for row in parser.rows:
        if row['url'] not in [x['url'] for x in urls]: urls.append(row)
    return urls


def crawl_products(download_images: bool):
    captured = now_iso()
    all_products = []
    pages = []
    total = None
    total_pages = 0
    page_no = 1
    while True:
        url = f'{SOURCE}/wp-json/wc/store/v1/products?per_page=100&page={page_no}'
        rows, headers = json_get(url)
        if page_no == 1:
            total = int(headers.get('X-WP-Total', len(rows)))
            total_pages = int(headers.get('X-WP-TotalPages', '1'))
        pages.append({'url': url, 'httpStatus': 200, 'recordCount': len(rows), 'sourceTotalHeader': headers.get('X-WP-Total'), 'sourceTotalPagesHeader': headers.get('X-WP-TotalPages')})
        all_products.extend(rows)
        if page_no >= total_pages or not rows:
            break
        page_no += 1

    wp_rows, wp_headers = json_get(f'{SOURCE}/wp-json/wp/v2/product?per_page=100&page=1')
    wp_by_id = {int(row['id']): row for row in wp_rows}
    category_rows, _ = json_get(f'{SOURCE}/wp-json/wp/v2/product_cat?per_page=100')
    category_by_id = {int(row['id']): row for row in category_rows}
    store_cats, _ = json_get(f'{SOURCE}/wp-json/wc/store/v1/products/categories?per_page=100')
    taxonomy = []
    for c in category_rows:
        taxonomy.append({'sourceCategoryId': c['id'], 'name': html.unescape(c.get('name') or ''), 'slug': c.get('slug'), 'parentId': c.get('parent'), 'sourceCount': c.get('count'), 'url': c.get('link')})

    all_products.sort(key=lambda row: (int(row['id']), row['slug']))
    seen_ids, seen_slugs = set(), set()
    records = []
    failures = []
    for idx, item in enumerate(all_products, 1):
        source_id = int(item['id'])
        slug = item['slug']
        if source_id in seen_ids or slug in seen_slugs:
            failures.append({'sourceProductId': source_id, 'slug': slug, 'error': 'Duplicate source product ID or slug encountered'})
            continue
        seen_ids.add(source_id); seen_slugs.add(slug)
        wp = wp_by_id.get(source_id, {})
        product_url = item.get('permalink') or wp.get('link') or f'{SOURCE}/product/{slug}/'
        page_html, _, page_status = request(product_url)
        time.sleep(0.25)
        variation_rows, variation_payload_ok = parse_variations(page_html) if page_html else ([], False)
        desc_blocks = collect_html(page_html, lambda tag, attrs: 'woocommerce-product-details__short-description' in classes(attrs)) if page_html else []
        additional_blocks = collect_html(page_html, lambda tag, attrs: attrs.get('id') == 'tab-additional_information') if page_html else []
        spec_rows = []
        if additional_blocks:
            class SpecParser(HTMLParser):
                def __init__(self): super().__init__(); self.row=[]; self.cell=''; self.in_cell=False; self.rows=[]; self.cell_tag=''
                def handle_starttag(self, tag, attrs):
                    if tag in ('th','td'):
                        self.in_cell=True; self.cell=''; self.cell_tag=tag
                def handle_data(self,data):
                    if self.in_cell: self.cell+=data
                def handle_endtag(self,tag):
                    if self.in_cell and tag == self.cell_tag:
                        self.row.append(clean_text(self.cell)); self.in_cell=False
                        if tag == 'td':
                            if self.row: self.rows.append(self.row)
                            self.row=[]
            sp=SpecParser(); sp.feed(additional_blocks[0]['html']); spec_rows=sp.rows
        # Related links are scoped to the related-products section.
        related_ids=[]
        if page_html:
            related_sections=collect_html(page_html, lambda tag, attrs: tag == 'section' and 'related' in classes(attrs))
            if related_sections:
                related_ids=[int(v) for v in re.findall(r'\bpost-(\d+)\b', related_sections[0]['html'])]
        wp_terms = wp.get('product_cat') or []
        assigned = []
        for term_id in wp_terms:
            term = category_by_id.get(int(term_id))
            if term:
                assigned.append({'sourceCategoryId': int(term_id), 'name': html.unescape(term.get('name') or ''), 'slug': term.get('slug')})
        if not assigned and any(t['slug'] == 'denim-jeans' for t in taxonomy):
            # The public product records carry the default parent category taxonomy in WP REST, but keep missing mappings explicit.
            assigned = []
        images=[]
        for image in item.get('images') or []:
            images.append({'sourceImageId': image.get('id'), 'originalUrl': image.get('src'), 'thumbnailUrl': image.get('thumbnail'), 'sourceAlt': image.get('alt') or '', 'sourceName': image.get('name') or '', 'role': 'product-gallery', 'permissionStatus': 'owner-authorized-for-project'})
        for variant in variation_rows:
            image_url=variant.get('imageUrl')
            if image_url and not any(x.get('originalUrl') == image_url for x in images):
                images.append({'sourceImageId': None, 'originalUrl': image_url, 'thumbnailUrl': image_url, 'sourceAlt': '', 'sourceName': '', 'role': 'variation-image', 'permissionStatus': 'owner-authorized-for-project'})
        price_data=item.get('prices') or {}
        minor=int(price_data.get('currency_minor_unit',2))
        price=cents_to_decimal(price_data.get('price'),minor)
        regular=cents_to_decimal(price_data.get('regular_price'),minor)
        sale=cents_to_decimal(price_data.get('sale_price'),minor)
        category_slugs=[x['slug'] for x in assigned]
        # Backfill the shared Denim Jeans parent only when public taxonomy explicitly assigns it.
        primary_collection='denim-jeans' if 'denim-jeans' in category_slugs else (category_slugs[0] if category_slugs else None)
        record={
            'sourceProductId':source_id,'name':html.unescape(item.get('name') or ''),'sourceNameHtml':item.get('name') or '',
            'slug':slug,'canonicalUrl':product_url,'sourceProductStatus':wp.get('status','unknown'),'sourceProductType':item.get('type'),
            'extractionTimestamp':captured,'extractionCompleteness':'complete' if page_status == 200 and variation_payload_ok else 'partial',
            'extractionNotes':[] if page_status == 200 and variation_payload_ok else [f'Product detail page HTTP {page_status}; size variation payload available={variation_payload_ok}'],
            'categoryAssignments':assigned,'primaryCollectionSlug':primary_collection,'categoryVerification':'pending-owner-approval',
            'sourceTagIds':wp.get('product_tag') or [],'sourceTags':item.get('tags') or [],
            'fitCandidates':fit_candidates({'name':html.unescape(item.get('name') or ''),'slug':slug,'sourceTags':item.get('tags') or [],'attributes':item.get('attributes') or []}),
            'commercial':{'currency':price_data.get('currency_code') or 'INR','observedCurrentPriceInr':price,'observedRegularPriceInr':regular,'observedSalePriceInr':sale if item.get('on_sale') else None,'onSaleAtExtraction':bool(item.get('on_sale')),'priceHtml':item.get('price_html') or '','observedAt':captured,'sourceUrl':product_url,'verificationStatus':'pending-current-price-confirmation'},
            'description':{'shortHtml':item.get('short_description') or '','shortText':clean_text(item.get('short_description') or ''),'detailShortHtml':desc_blocks[0]['html'] if desc_blocks else '', 'detailShortText':clean_text(desc_blocks[0]['html']) if desc_blocks else '', 'fullDescriptionHtml':item.get('description') or '', 'fullDescriptionText':clean_text(item.get('description') or ''),'additionalInformationHtml':additional_blocks[0]['html'] if additional_blocks else '', 'specificationRows':spec_rows,'verificationStatus':'pending-owner-review'},
            'attributes':item.get('attributes') or [],'variants':variation_rows,'variantOptions':[{ 'name':a.get('name'), 'options':[t.get('name') for t in a.get('terms') or []], 'variationAttribute':a.get('has_variations',False)} for a in item.get('attributes') or []],
            'sku':item.get('sku') or None,'stockAtParentAtExtraction': 'in-stock' if item.get('is_in_stock') is True else ('out-of-stock' if item.get('is_in_stock') is False else 'unknown'),
            'stockVerificationStatus':'pending-live-inventory-confirmation','relatedSourceProductIds':list(dict.fromkeys(related_ids)),
            'images':images,'sourceModifiedAt':wp.get('modified_gmt') or wp.get('modified') or None,
            'verification':{'productApproval':'pending','collection':'pending','currentPrice':'pending','description':'pending','fit':'pending','colour':'pending','wash':'pending','fabric':'pending','composition':'pending','care':'pending','variants':'source-observed-pending','inventory':'pending-live-confirmation','imagePermission':'owner-authorized-for-project'},
        }
        records.append(record)
        print(f'[{idx}/{len(all_products)}] {source_id} {slug}: price={price} images={len(images)} variants={len(variation_rows)} categories={category_slugs or "(none from taxonomy API)"} detail={page_status}',flush=True)

    # Page and editorial content, retained as source records rather than copied into storefront UI.
    content_records=[]
    try:
        posts, post_headers=json_get(f'{SOURCE}/wp-json/wp/v2/posts?per_page=100&_embed=1')
        for post in posts:
            content_records.append({'type':'journal-article','sourceId':post['id'],'slug':post.get('slug'),'titleHtml':post.get('title',{}).get('rendered',''),'title':clean_text(post.get('title',{}).get('rendered','')),'canonicalUrl':post.get('link'),'publishedAt':post.get('date_gmt') or post.get('date'),'modifiedAt':post.get('modified_gmt') or post.get('modified'),'contentHtml':post.get('content',{}).get('rendered',''),'contentText':clean_text(post.get('content',{}).get('rendered','')),'excerptHtml':post.get('excerpt',{}).get('rendered',''),'featuredMedia':(post.get('_embedded',{}).get('wp:featuredmedia') or [{}])[0].get('source_url'),'extractionTimestamp':captured,'publicationApproval':'pending-owner-review'})
    except Exception as exc:
        failures.append({'type':'journal','error':str(exc)})
    page_records=[]
    try:
        pages_rows,_=json_get(f'{SOURCE}/wp-json/wp/v2/pages?per_page=100&_embed=1')
        for page in pages_rows:
            title=clean_text(page.get('title',{}).get('rendered',''))
            slug=page.get('slug')
            page_records.append({'type':'public-page','sourceId':page['id'],'slug':slug,'title':title,'canonicalUrl':page.get('link'),'publishedAt':page.get('date_gmt') or page.get('date'),'modifiedAt':page.get('modified_gmt') or page.get('modified'),'contentHtml':page.get('content',{}).get('rendered',''),'contentText':clean_text(page.get('content',{}).get('rendered','')),'featuredMedia':(page.get('_embedded',{}).get('wp:featuredmedia') or [{}])[0].get('source_url'),'extractionTimestamp':captured,'publicationApproval':'pending-owner-review'})
    except Exception as exc:
        failures.append({'type':'pages','error':str(exc)})
    home_html,_,home_status=request(f'{SOURCE}/')
    home_images=html_image_urls(home_html) if home_html else []
    content_records.extend(page_records)

    MIGRATION.mkdir(parents=True,exist_ok=True)
    source_record={'sourceWebsite':SOURCE,'sourceApi':'/wp-json/wc/store/v1/products','capturedAt':captured,'sourceShopReportedCount':total,'storeApiTotalPages':total_pages,'storeApiRetrievedCount':len(all_products),'wpRestRetrievedCount':len(wp_rows),'categoryTaxonomy':taxonomy,'storeApiCategorySnapshot':store_cats,'pagination':pages,'uniqueProductsFound':len(records),'duplicateOrExtractionIssues':failures,'products':records,'otherPublicContent':content_records,'homepageImages':home_images,'homepageHttpStatus':home_status,'notes':['Inventory availability in the source is an extraction-time observation only.','Image reuse permissions are not inferred from public access.','All migrated approval/verification statuses remain pending.']}
    (MIGRATION/'source-catalogue.json').write_text(json.dumps(source_record,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    (MIGRATION/'source-content.json').write_text(json.dumps({'sourceWebsite':SOURCE,'capturedAt':captured,'records':content_records,'homepageImages':home_images},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    with (MIGRATION/'source-catalogue.csv').open('w',newline='',encoding='utf-8-sig') as f:
        fields=['sourceProductId','name','slug','canonicalUrl','sourceProductStatus','primaryCollectionSlug','categoryAssignments','observedCurrentPriceInr','observedRegularPriceInr','observedSalePriceInr','currency','shortDescription','fullDescription','variantSizes','variantCount','variantsInStockObserved','variantsOutOfStockObserved','variantsUnknown','sku','imageCount','extractionTimestamp','extractionCompleteness','verificationStatus']
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
        for p in records:
            variants=p['variants'];
            w.writerow({'sourceProductId':p['sourceProductId'],'name':p['name'],'slug':p['slug'],'canonicalUrl':p['canonicalUrl'],'sourceProductStatus':p['sourceProductStatus'],'primaryCollectionSlug':p['primaryCollectionSlug'],'categoryAssignments':json.dumps(p['categoryAssignments'],ensure_ascii=False),'observedCurrentPriceInr':p['commercial']['observedCurrentPriceInr'],'observedRegularPriceInr':p['commercial']['observedRegularPriceInr'],'observedSalePriceInr':p['commercial']['observedSalePriceInr'],'currency':p['commercial']['currency'],'shortDescription':p['description']['shortText'],'fullDescription':p['description']['fullDescriptionText'] or p['description']['detailShortText'],'variantSizes':', '.join(str(v['size']) for v in variants if v.get('size')),'variantCount':len(variants),'variantsInStockObserved':sum(v['availabilityAtExtraction']=='in-stock' for v in variants),'variantsOutOfStockObserved':sum(v['availabilityAtExtraction']=='out-of-stock' for v in variants),'variantsUnknown':sum(v['availabilityAtExtraction']=='unknown' for v in variants),'sku':p['sku'] or '', 'imageCount':len(p['images']),'extractionTimestamp':p['extractionTimestamp'],'extractionCompleteness':p['extractionCompleteness'],'verificationStatus':'pending-owner-approval'})
    if download_images:
        download_assets(source_record)
    create_report(source_record)


def download_assets(source_record):
    jobs=[]
    for product in source_record['products']:
        for position,image in enumerate(product['images'],1):
            url=image.get('originalUrl')
            if url: jobs.append((product,position,image,url))
    # Reuse identical source URLs, but hash distinct URLs to identify duplicate files too.
    url_map={}
    for job in jobs: url_map.setdefault(job[3],[]).append(job)
    failed=[]; image_entries=[]; hash_map={}
    def download_one(entry):
        url, url_jobs=entry
        try:
            data,mime,extension,dimensions,sha=fetch_image(url)
            width,height=dimensions if dimensions else (None,None)
            result={'url':url,'bytes':data,'mime':mime,'extension':extension,'width':width,'height':height,'sha256':sha}
            return result,None
        except Exception as exc:
            return None,{'originalUrl':url,'error':str(exc)}
    all_downloaded={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        futures={pool.submit(download_one,entry):entry for entry in url_map.items()}
        for future in concurrent.futures.as_completed(futures):
            result,error=future.result()
            if error: failed.append(error)
            else: all_downloaded[result['url']]=result
    entries_by_product={p['sourceProductId']:[] for p in source_record['products']}
    for product,position,image,url in jobs:
        result=all_downloaded.get(url)
        entry={'sourceWebsite':SOURCE,'sourceProductId':product['sourceProductId'],'productSlug':product['slug'],'sourceImageId':image.get('sourceImageId'),'originalUrl':url,'thumbnailUrl':image.get('thumbnailUrl'),'sourceAlt':image.get('sourceAlt'),'sourceName':image.get('sourceName'),'role':image.get('role'),'extractedAt':source_record['capturedAt'],'permissionStatus':image.get('permissionStatus', 'needs-owner-confirmation'),'downloadStatus':'failed','localPath':None,'actualMimeType':None,'actualFormat':None,'width':None,'height':None,'sha256':None,'byteLength':None,'duplicateOf':None}
        if result:
            suffix=f'{position:02d}-{safe_slug(image.get("sourceName") or f"image-{position}")}{result["extension"]}'
            relative=Path('public/assets/products')/product['slug']/suffix
            destination=ROOT/relative
            destination.parent.mkdir(parents=True,exist_ok=True)
            destination.write_bytes(result['bytes'])
            entry.update({'downloadStatus':'downloaded','localPath':relative.as_posix(),'actualMimeType':result['mime'],'actualFormat':result['extension'].lstrip('.'),'width':result['width'],'height':result['height'],'sha256':result['sha256'],'byteLength':len(result['bytes'])})
            if result['sha256'] in hash_map:
                entry['duplicateOf']=hash_map[result['sha256']]
            else: hash_map[result['sha256']]=relative.as_posix()
            image['localPath']='/'+relative.as_posix()
            image['actualMimeType']=result['mime'];image['actualFormat']=result['extension'].lstrip('.')
            image['width']=result['width'];image['height']=result['height'];image['sha256']=result['sha256'];image['downloadStatus']='downloaded'
        else:
            failed_item=next((x for x in failed if x['originalUrl']==url),None)
            entry['error']=failed_item['error'] if failed_item else 'Download missing'
        entries_by_product[product['sourceProductId']].append(entry)
        image_entries.append(entry)
    # Keep site campaign, journal and brand media separate from garment photography.
    content_jobs=[]
    for item in source_record.get('homepageImages',[]):
        content_jobs.append({'url':item['url'],'label':'homepage','type':'campaign'})
    for item in source_record.get('otherPublicContent',[]):
        if item.get('featuredMedia'):
            content_jobs.append({'url':item['featuredMedia'],'label':item.get('slug') or item.get('type'),'type':'editorial' if item.get('type')=='journal-article' else 'brand'})
    unique_content={}
    for item in content_jobs: unique_content.setdefault(item['url'],item)
    content_entries=[]
    for url,item in unique_content.items():
        result=all_downloaded.get(url)
        if result is None:
            try:
                data,mime,extension,dimensions,sha=fetch_image(url)
                width,height=dimensions if dimensions else (None,None)
                result={'url':url,'bytes':data,'mime':mime,'extension':extension,'width':width,'height':height,'sha256':sha}
            except Exception as exc:
                failed.append({'originalUrl':url,'error':str(exc),'contentAsset':True});result=None
        entry={'sourceWebsite':SOURCE,'sourceUrl':url,'originalUrl':url,'label':item['label'],'assetType':item['type'],'extractedAt':source_record['capturedAt'],'permissionStatus':'needs-owner-confirmation','downloadStatus':'failed','localPath':None,'actualMimeType':None,'actualFormat':None,'width':None,'height':None,'sha256':None,'byteLength':None,'duplicateOf':None}
        if result:
            folder={'campaign':'campaigns','editorial':'editorial','brand':'brand'}[item['type']]
            relative=Path('public/assets')/folder/(safe_slug(item['label'])+'-'+result['sha256'][:10]+result['extension'])
            destination=ROOT/relative;destination.parent.mkdir(parents=True,exist_ok=True)
            if not destination.exists(): destination.write_bytes(result['bytes'])
            entry.update({'downloadStatus':'downloaded','localPath':'/'+relative.as_posix(),'actualMimeType':result['mime'],'actualFormat':result['extension'].lstrip('.'),'width':result['width'],'height':result['height'],'sha256':result['sha256'],'byteLength':len(result['bytes'])})
            if result['sha256'] in hash_map: entry['duplicateOf']=hash_map[result['sha256']]
            else: hash_map[result['sha256']]=relative.as_posix()
        content_entries.append(entry)
    asset_data={'sourceWebsite':SOURCE,'capturedAt':source_record['capturedAt'],'downloadedUniqueSourceUrls':len(all_downloaded),'failedUniqueSourceUrls':len([x for x in failed if not x.get('contentAsset')]),'assetAssociations':len(image_entries),'duplicateContentAssociations':sum(bool(x['duplicateOf']) for x in image_entries+content_entries),'uniqueSha256Count':len(hash_map),'permissionStatusDefault':'needs-owner-confirmation','failures':failed,'assets':image_entries,'campaignAndEditorialAssets':content_entries}
    for p in source_record['products']:
        p['images']=entries_by_product[p['sourceProductId']]
    # Persist updated local provenance in source JSON as well as the standalone image manifest.
    (MIGRATION/'source-catalogue.json').write_text(json.dumps(source_record,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    (MIGRATION/'asset-manifest.json').write_text(json.dumps(asset_data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


def create_report(data):
    products=data['products']; counts={}
    for p in products:
        for cat in p['categoryAssignments']:
            counts[cat['slug']]=counts.get(cat['slug'],0)+1
    descriptions=sum(bool(p['description']['shortText'] or p['description']['detailShortText'] or p['description']['fullDescriptionText']) for p in products)
    priced=sum(p['commercial']['observedCurrentPriceInr'] is not None for p in products)
    variants=[v for p in products for v in p['variants']]
    try: asset_data=json.loads((MIGRATION/'asset-manifest.json').read_text(encoding='utf8'))
    except (OSError,json.JSONDecodeError): asset_data=None
    downloaded=sum(x['downloadStatus']=='downloaded' for x in asset_data['assets']) if asset_data else None
    failed=sum(x['downloadStatus']!='downloaded' for x in asset_data['assets']) if asset_data else None
    content_downloaded=sum(x['downloadStatus']=='downloaded' for x in asset_data['campaignAndEditorialAssets']) if asset_data else None
    content_failed=sum(x['downloadStatus']!='downloaded' for x in asset_data['campaignAndEditorialAssets']) if asset_data else None
    duplicates=asset_data['duplicateContentAssociations'] if asset_data else None
    lines=[
        '# Public catalogue migration report','',f"- Captured: {data['capturedAt']}",f"- Source: {SOURCE}",
        f"- Shop reports: {data['sourceShopReportedCount']} products across {data['storeApiTotalPages']} public API page(s).",
        f"- Unique product records extracted: {data['uniqueProductsFound']}.",
        f"- Source products with descriptions: {descriptions}/{len(products)}.",
        f"- Source products with observed current INR prices: {priced}/{len(products)}.",
        f"- Source variant rows extracted from product pages: {len(variants)} ({sum(v['availabilityAtExtraction']=='in-stock' for v in variants)} shown in stock, {sum(v['availabilityAtExtraction']=='out-of-stock' for v in variants)} shown out of stock at extraction; inventory is not approved live stock).",
        f"- Category memberships from public WordPress taxonomy: {json.dumps(counts,ensure_ascii=False)}.",
        f"- Product detail page or variation extraction failures: {sum(p['extractionCompleteness']!='complete' for p in products)}.",
        f"- Duplicate IDs/slugs or extraction errors: {len(data['duplicateOrExtractionIssues'])}.",
        f"- Product image associations downloaded: {downloaded if downloaded is not None else 'not run'}; failed: {failed if failed is not None else 'not run'}.",
        f"- Campaign/editorial/brand assets downloaded: {content_downloaded if content_downloaded is not None else 'not run'}; failed: {content_failed if content_failed is not None else 'not run'}.",
        f"- Duplicate image content associations (SHA-256): {duplicates if duplicates is not None else 'not run'}.",
        '', '## Verification and publication status','',
        'Official product-gallery photography reuse is owner-authorized for this project. Product, price, collection, description, variant and live-inventory verification fields remain pending owner review. No source-observed stock state is imported as verified inventory.',
        '', '## Category notes','',
        'The public product taxonomy is authoritative for category membership. Denim Jeans is the shared parent collection and Premium Denim / Plus Size Denim are overlapping assignments. The JSON contains source term IDs and each product association; the SQL schema/import must preserve multiple collection memberships.',
        '', '## Source limitations','',
        'The WordPress/WooCommerce public APIs provide the published parent product record. Individual product pages provide variation IDs, size, visible SKU, variant price, availability text and variation images when present. These are extraction-time observations only. Missing SKUs remain null; inventory must be refreshed and owner-approved before purchase.',
        '', '## Assets','',
        'See `asset-manifest.json` for image download status, detected format/dimensions, SHA-256, duplicate mapping and local path. No public availability is treated as proof of reuse rights.',
        '', 'Official NAMeless product-gallery image reuse is owner-authorized for this project. Other campaign/editorial assets remain `needs-owner-confirmation` unless separately supplied or approved.',
    ]
    (MIGRATION/'migration-report.md').write_text('\n'.join(lines)+'\n',encoding='utf8')


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--download-images',action='store_true',help='download full image URLs and update asset manifest')
    args=parser.parse_args()
    try: crawl_products(args.download_images)
    except Exception as error:
        print(f'Extraction failed: {error}',file=sys.stderr);sys.exit(1)
