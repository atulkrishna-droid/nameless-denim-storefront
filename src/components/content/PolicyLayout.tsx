import { Link } from 'react-router-dom';
import { ArrowLeft, CircleAlert } from 'lucide-react';
import type { PolicyReference } from '../../data/businessContent';
import { Container } from '../ui/Container';
import { EditorialPageHeader } from './EditorialPageHeader';
import { policies } from '../../data/businessContent';

export function PolicyLayout({ policy }: { policy: PolicyReference }) {
  return <Container className="content-page policy-page"><Link to="/help/" className="back-link"><ArrowLeft size={15}/> Help centre</Link><EditorialPageHeader eyebrow="CUSTOMER INFORMATION / OWNER REVIEW REQUIRED" title={policy.title} intro="This page is a publication-ready structure. Current approved legal wording has not been supplied." />
    <section className="policy-pending" role="status"><CircleAlert size={22}/><div><h2>Owner review required</h2><p>{policy.reviewNote}</p><p>Do not rely on this page as a final policy or legal agreement. Confirm the approved policy text before launch.</p></div></section>
    <nav className="policy-page__nav" aria-label="Policies">{policies.map((item) => <Link key={item.slug} aria-current={item.slug === policy.slug ? 'page' : undefined} to={`/policies/${item.slug}/`}>{item.title}</Link>)}</nav>
  </Container>;
}
