import { useEffect, useMemo, useState, type FormEvent, type PropsWithChildren } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Instagram, MoveRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { shopLinks } from '../data/navigation';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import type { Product } from '../types';
import { getCatalogueFitOptions, getProducts } from '../services/catalog';
import { ProductGrid } from '../components/catalog/ProductGrid';
import { CampaignVideo } from '../components/home/CampaignVideo';
import { presentationReviews } from '../data/presentationReviews';
import { collectionImages, editorialImages } from '../data/editorialAssets';

export function HomePage() {
  useDocumentTitle('The Denim Project');
  const reduceMotion = useReducedMotion();
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogueState, setCatalogueState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  useEffect(() => {
    let active = true;
    getProducts().then((items) => { if (active) { setProducts(items); setCatalogueState('ready'); } }).catch(() => { if (active) setCatalogueState('unavailable'); });
    return () => { active = false; };
  }, []);
  const featured = useMemo(() => products.slice(0, 4), [products]);
  const verifiedArrivals = useMemo(() => products.filter((product) => product.newArrivalDateVerification === 'verified' && product.newArrivalDate).sort((a, b) => Date.parse(b.newArrivalDate!) - Date.parse(a.newArrivalDate!)).slice(0, 4), [products]);
  const newArrivals = useMemo(() => verifiedArrivals.length ? verifiedArrivals : products.slice(5, 9), [products, verifiedArrivals]);
  const fits = useMemo(() => getCatalogueFitOptions(products), [products]);
  const fitDiscovery = useMemo(() => {
    const usedImages = new Set<string>();
    return fits.map((fit) => {
    const matching = products.filter((product) => product.fits.includes(fit));
    const image = matching.flatMap((product) => product.images).find((item) => item.permission === 'approved' && !usedImages.has(item.src));
    if (image) usedImages.add(image.src);
    return { fit, count: matching.length, image: image?.src ?? null, alt: image?.alt ?? `${fit.replace('-', ' ')} denim fit` };
  });
  }, [fits, products]);

  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setNewsletterStatus('Your email is valid, but newsletter signup is not connected yet. No subscription was sent.');
  }

  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <motion.div className="hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={reduceMotion ? { duration: 0 } : { duration: .5, ease: 'easeOut' }}>
          <p className="eyebrow">NAMeless — THE DENIM PROJECT</p>
          <h1 id="hero-heading" aria-label="DENIM WITHOUT LIMITS."><motion.span className="hero-line" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .42, delay: reduceMotion ? 0 : .08 }}>DENIM</motion.span><motion.span className="hero-line hero-line--middle" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .42, delay: reduceMotion ? 0 : .16 }}>WITHOUT</motion.span><motion.span className="hero-line" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .42, delay: reduceMotion ? 0 : .24 }}>LIMITS.</motion.span></h1>
          <p className="hero-description">A new point of view on everyday denim.<br />Built around fit, fabric, finish and individuality.</p>
          <div className="hero-actions"><Button to="/denim-jeans/">Shop Denim Jeans <ArrowRight size={17} /></Button><Link className="underlined-link" to="/premium-denim/">Explore Premium Denim <ArrowUpRight size={15} /></Link></div>
        </motion.div>
        <motion.div className="hero-art" initial={reduceMotion ? false : { opacity: 0, scale: 1.015 }} animate={{ opacity: 1, scale: 1 }} transition={reduceMotion ? { duration: 0 } : { duration: .6, ease: 'easeOut' }}>
          <img className="hero-static-image" src={collectionImages[0].src} width="1024" height="1024" fetchPriority="high" alt={collectionImages[0].alt} />
          <span className="hero-art__label">Denim Jeans · Collection 01</span>
        </motion.div>
      </section>

      <section className="section section--collections" aria-labelledby="collections-title">
        <Container>
          <Reveal reduceMotion={reduceMotion}>
            <div className="section-heading"><div><p className="eyebrow">01 / FIND YOUR DENIM</p><h2 id="collections-title">Three ways<br />into the project.</h2></div><p className="section-intro">Find your place in the NAMeless denim project.</p></div>
          </Reveal>
          <div className="collection-grid">
            {shopLinks.slice(1).map((item, index) => {
              const image = collectionImages[index];
              return (
              <Reveal key={item.to} reduceMotion={reduceMotion} delay={index * 0.06}>
                <Link className={`collection-card collection-card--${index + 1}`} to={item.to}>
                  <motion.div className={`collection-visual collection-visual--${index + 1}`} initial={reduceMotion ? false : { opacity: 0, scale: .985 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduceMotion ? 0 : .4, delay: reduceMotion ? 0 : .08 + index * .06 }}><img className="collection-visual__image" src={image.src} width="1024" height="1024" loading="lazy" alt={image.alt} /><span className="collection-number">{image.number}</span><span className="collection-placeholder">{item.label}</span><span className="collection-arrow"><ArrowUpRight size={19} /></span></motion.div>
                  <div className="collection-meta"><div><h3>{item.label}</h3><p>Explore Collection</p></div><span>↗</span></div>
                </Link>
              </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="fit-section" aria-labelledby="fits-title">
        <Container className="fit-section__inner">
          <Reveal reduceMotion={reduceMotion}>
            <div className="fit-section__heading"><div><p className="eyebrow">02 / FIND YOUR SILHOUETTE</p><h2 id="fits-title">Shop by fit</h2></div><p className="section-intro">Find a silhouette using the fit information listed for NAMeless styles.</p></div>
          </Reveal>
          <div className="fit-discovery">
            <div className="fit-links">{fitDiscovery.map(({ fit, count, image, alt }, index) => <Link className="fit-link-card" key={fit} to={`/shop/?fit=${encodeURIComponent(fit)}`} aria-label={`Explore ${fit.replace('-', ' ')} fit, ${count} ${count === 1 ? 'style' : 'styles'}`}>
              <div className={`fit-link-card__visual${image ? '' : ' fit-link-card__visual--fallback'}`}>
                {image ? <img src={image} alt={alt} width="640" height="720" loading="lazy" /> : <span aria-hidden="true">N.</span>}
                <span className="fit-link-card__number">{String(index + 1).padStart(2, '0')}</span>
                <span className="fit-link-card__arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
              </div>
              <span className="fit-link-card__details"><span><strong>{fit.replace('-', ' ')}</strong><small>{count} {count === 1 ? 'style' : 'styles'}</small></span><span className="fit-link-card__explore">Explore fit <MoveRight size={16} /></span></span>
            </Link>)}</div>
            <Link className="fit-discovery__all" to="/shop/">View all denim <MoveRight size={16} /></Link>
          </div>
        </Container>
      </section>

      <section className="section section--products" aria-labelledby="featured-title">
        <Container>
          <Reveal reduceMotion={reduceMotion}>
            <div className="section-heading"><div><p className="eyebrow">03 / THE CURRENT LINEUP</p><h2 id="featured-title">Featured denim</h2></div><p className="section-intro">A focused edit from the official NAMeless denim catalogue.</p></div>
          </Reveal>
          <p className="catalog-presentation-note">Official NAMeless source snapshot captured 9 December 2026. Displayed prices and size lists reflect that capture; live inventory and purchase approval are not connected.</p>
          {catalogueState === 'loading' ? <div className="catalog-empty" role="status"><p>Loading denim…</p></div> : featured.length ? <ProductGrid products={featured} /> : <ProductStatus unavailable={catalogueState === 'unavailable'} />}
        </Container>
      </section>

      <section className="new-arrivals" aria-labelledby="arrivals-title">
        <Container className="new-arrivals__inner"><div><p className="eyebrow">04 / THE LATEST EDIT</p><h2 id="arrivals-title">New arrivals</h2></div><p>{verifiedArrivals.length ? 'Styles with a verified arrival date.' : 'A curated selection from the source catalogue; no arrival date is claimed.'}</p><Link className="underlined-link" to="/shop/">Explore all products <ArrowRight size={15} /></Link></Container>
        {newArrivals.length > 0 && <Container className="new-arrivals__products"><ProductGrid products={newArrivals} />
        </Container>}
      </section>

      <section className="reviews-preview" aria-labelledby="reviews-title"><Container><div className="reviews-preview__heading"><div><p className="eyebrow">CUSTOMER FEEDBACK / PRESENTATION PREVIEW</p><h2 id="reviews-title">Worn. Loved. Repeated.</h2></div><p className="reviews-preview__notice">Sample customer feedback — presentation preview. These illustrative examples are not genuine customer reviews.</p></div><div className="reviews-preview__grid">{presentationReviews.map((review) => <article className="reviews-preview__card" key={review.label}><span>{review.label}</span><p>“{review.quote}”</p></article>)}</div></Container></section>

      <section className="story-band" aria-labelledby="story-title"><Container className="story-band__inner"><div className="story-copy"><p className="eyebrow">05 / OUR POINT OF VIEW</p><h2 id="story-title">One idea.<br /><em>Every fit.</em></h2><p>NAMeless began in 2018 with Torino Fashion Store. In 2022, Torino evolved into a denim-focused brand. Its first classic black jeans became the foundation of The Black Denim Project.</p><Button variant="secondary" to="/about/">Discover our story <ArrowRight size={16} /></Button></div><div className="story-film"><CampaignVideo /></div><span className="story-mark" aria-hidden="true">N.</span></Container></section>

      <section className="craft-section" aria-labelledby="craft-title">
        <Container className="craft-section__inner"><div className="craft-copy"><p className="eyebrow">06 / THE DENIM PROJECT</p><h2 id="craft-title">Fit.<br />Fabric.<br /><span>Finish.</span></h2><p>Three details shape the visual language of denim. Product-specific materials and construction are listed only when they appear in the source record.</p><Link className="underlined-link" to="/about/">More about NAMeless <ArrowUpRight size={15} /></Link></div><div className="craft-visuals"><img src={editorialImages.fitFabricFinish.src} width="900" height="1600" loading="lazy" alt="Monochrome close-up of denim fabric, stitching and garment construction" /><img src={editorialImages.fabricDetail.src} width="2048" height="1536" loading="lazy" alt="Black and white editorial detail of denim weave and stitching" /></div></Container>
      </section>

      <section className="construction-detail" aria-labelledby="construction-title"><Container className="construction-detail__inner"><img src={editorialImages.constructionDetail.src} width="1200" height="1200" loading="lazy" alt="Editorial close-up of a black denim waistband, button and stitching" /><div><p className="eyebrow">07 / CONSTRUCTION DETAILS</p><h2 id="construction-title">The details make the denim.</h2><p>A close study of black denim hardware, seams and construction. Product-specific details remain linked to each source product record.</p><Link className="underlined-link" to="/premium-denim/">Explore Premium Denim <ArrowUpRight size={15} /></Link></div></Container></section>

      <section className="journal-callout" aria-labelledby="journal-title"><Container><p className="eyebrow">08 / FROM THE JOURNAL</p><h2 id="journal-title">Denim, considered.</h2><p>Notes from the denim project archive.</p><Link className="underlined-link" to="/journal/">Visit the journal <ArrowUpRight size={15} /></Link></Container></section>

      <section className="instagram-section" aria-labelledby="instagram-title"><Container className="instagram-section__inner"><div><p className="eyebrow">09 / FOLLOW THE PROJECT</p><h2 id="instagram-title">FOLLOW THE PROJECT.</h2><p>Find NAMeless on Instagram.</p></div><a className="instagram-link" href="https://www.instagram.com/namelessdenim.in/" target="_blank" rel="noreferrer"><Instagram size={20} /> @namelessdenim.in <ArrowUpRight size={16} /></a></Container></section>

      <section className="service-strip" aria-label="Service information status"><Container><p className="eyebrow">CUSTOMER CARE</p><p>Shipping, payment, COD, return and support details are being confirmed before publication.</p><Link to="/help/">Help centre <ArrowRight size={15} /></Link></Container></section>

      <section className="newsletter-section" aria-labelledby="newsletter-title"><Container className="newsletter-section__inner"><div><p className="eyebrow">10 / STAY IN THE LOOP</p><h2 id="newsletter-title">Notes from<br />the project.</h2><p>Get a note when new stories and collections are ready.</p></div><form className="newsletter-form" onSubmit={handleNewsletter} noValidate><label htmlFor="newsletter-email">Email address</label><div className="newsletter-form__row"><input id="newsletter-email" type="email" autoComplete="email" placeholder="you@example.com" required onChange={() => setNewsletterStatus('')} /><button type="submit" aria-label="Submit newsletter email"><ArrowRight size={18} /></button></div><p className="newsletter-privacy">Submitting only checks the email format. Newsletter signup is not connected yet.</p><p className="newsletter-status" role="status" aria-live="polite">{newsletterStatus}</p></form></Container></section>
    </>
  );
}

function Reveal({ children, reduceMotion, delay = 0 }: PropsWithChildren<{ reduceMotion: boolean | null; delay?: number }>) {
  return <motion.div initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: reduceMotion ? 0 : 0.45, delay }}>{children}</motion.div>;
}

function ProductStatus({ unavailable }: { unavailable: boolean }) {
  return <div className="empty-catalog"><div className="empty-catalog__mark" aria-hidden="true">N</div><div><h3>{unavailable ? 'Catalogue connection unavailable' : 'Approved catalogue pending'}</h3><p>{unavailable ? 'The product service could not be reached. Try browsing again later.' : 'Imported source data remains hidden from this environment until the catalogue is approved for display.'}</p></div><Button variant="text" to="/shop/">Shop collection <ArrowRight size={16} /></Button></div>;
}
