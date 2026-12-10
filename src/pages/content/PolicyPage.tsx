import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getPolicyReference } from '../../data/businessContent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';
import { PolicyLayout } from '../../components/content/PolicyLayout';

export function PolicyPage() {
  const { slug = '' } = useParams();
  const policy = getPolicyReference(slug);
  useDocumentTitle(policy?.title ?? 'Policy unavailable');
  return policy ? <PolicyLayout policy={policy}/> : <Container className="content-page"><Link className="back-link" to="/help/"><ArrowLeft size={15}/> Help centre</Link><EditorialPageHeader eyebrow="CUSTOMER INFORMATION" title="Policy not found." intro="No policy page matches this address."/></Container>;
}
