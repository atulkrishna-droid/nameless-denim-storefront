#!/usr/bin/env python3
import csv
import hashlib
import importlib.util
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIGRATION = ROOT / 'data/migration'
catalogue = json.loads((MIGRATION / 'source-catalogue.json').read_text(encoding='utf8'))
assets = json.loads((MIGRATION / 'asset-manifest.json').read_text(encoding='utf8'))
rows = catalogue['products']
assert catalogue['sourceShopReportedCount'] == len(rows) == 34
assert len({row['sourceProductId'] for row in rows}) == len(rows)
assert len({row['slug'] for row in rows}) == len(rows)
assert all(row['canonicalUrl'].startswith('https://namelessdenim.in/product/') for row in rows)
assert all(row['commercial']['currency'] == 'INR' for row in rows)
assert all(row['commercial']['observedCurrentPriceInr'] is not None for row in rows)
assert all(re.fullmatch(r'\d+\.\d{2}', row['commercial']['observedCurrentPriceInr']) for row in rows)
assert sum(bool(row['description']['shortText']) for row in rows) == 28
category_counts = Counter(cat['slug'] for row in rows for cat in row['categoryAssignments'])
assert category_counts == {'denim-jeans': 34, 'premium-denim': 12, 'plus-size-denim': 4}
variants = [variant for row in rows for variant in row['variants']]
assert len(variants) == 188
assert len({variant['sourceVariantId'] for variant in variants}) == len(variants)
assert Counter(variant['availabilityAtExtraction'] for variant in variants) == {'in-stock': 145, 'out-of-stock': 43}
assert all(variant['inventoryVerificationStatus'] == 'pending-current-inventory-confirmation' for variant in variants)
assert all(not row['sku'] and all(not variant['sku'] for variant in row['variants']) for row in rows)

spec = importlib.util.spec_from_file_location('extractor', ROOT / 'scripts/extract-public-catalogue.py')
extractor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(extractor)
assert len(assets['assets']) == 198
assert all(asset['permissionStatus'] == 'owner-authorized-for-project' for asset in assets['assets'])
assert all(asset['permissionStatus'] == 'needs-owner-confirmation' for asset in assets['campaignAndEditorialAssets'])
assert all(asset['downloadStatus'] == 'downloaded' for asset in assets['assets'])
assert len(assets['failures']) == 0
hashes = Counter()
for asset in assets['assets'] + assets['campaignAndEditorialAssets']:
    path = ROOT / asset['localPath'].lstrip('/')
    assert path.is_file(), f'Missing asset {path}'
    data = path.read_bytes()
    assert hashlib.sha256(data).hexdigest() == asset['sha256']
    mime, extension = extractor.detect_mime(data, None)
    assert extension.lstrip('.') == asset['actualFormat']
    assert mime == asset['actualMimeType']
    dims = extractor.parse_dimensions(data, mime)
    assert dims == (asset['width'], asset['height'])
    hashes[asset['sha256']] += 1
assert sum(n > 1 for n in hashes.values()) >= 1
with (MIGRATION / 'source-catalogue.csv').open(encoding='utf-8-sig', newline='') as file:
    csv_rows = list(csv.DictReader(file))
assert len(csv_rows) == len(rows)
assert {row['sourceProductId'] for row in csv_rows} == {str(row['sourceProductId']) for row in rows}
print('Source catalogue migration assertions passed: 34 products, 3 category memberships, 188 variants, 198 product-image associations, all assets hash/format/dimension validated.')
