import { ArrowLeft, ArrowUpRight, CircleDashed } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { titleFromPath } from '../utils/routes';
import { Container } from '../components/ui/Container';
import { StatusPanel } from '../components/ui/StatusPanel';

export function PlaceholderPage() {
  const location = useLocation();
  const title = titleFromPath(location.pathname);
  useDocumentTitle(title);
  return (
    <Container className="placeholder-page">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Back home</Link>
      <p className="eyebrow">THE DENIM PROJECT / {location.pathname.replaceAll('/', ' ').trim().toUpperCase()}</p>
      <h1>{title}</h1>
      <StatusPanel eyebrow="FOUNDATION PHASE" title="This page is being prepared.">
        <p>Verified content and customer functionality for this page will be added in a later development phase. We won’t display unconfirmed product, policy, store or order information.</p>
      </StatusPanel>
      <Link className="underlined-link" to="/shop/">Explore the shop <ArrowUpRight size={15} /></Link>
    </Container>
  );
}

export function LoadingPage() {
  return <div className="loading-state" role="status"><CircleDashed className="loading-spinner" size={22} /><span>Loading page</span></div>;
}

export function ErrorPage() {
  useDocumentTitle('Page unavailable');
  return <Container className="placeholder-page"><p className="eyebrow">SOMETHING WENT WRONG</p><h1>We couldn’t load this page.</h1><p className="section-intro">Please try again in a moment.</p><Link className="underlined-link" to="/">Return home <ArrowLeft size={15} /></Link></Container>;
}

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return <Container className="placeholder-page"><p className="eyebrow">404 / NOT FOUND</p><h1>This page isn’t here.</h1><p className="section-intro">The address may have changed or the page may not be available yet.</p><Link className="underlined-link" to="/">Return home <ArrowLeft size={15} /></Link></Container>;
}
