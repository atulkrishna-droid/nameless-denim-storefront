import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';
import { FaqAccordion } from '../../components/content/FaqAccordion';

export function HelpPage() {
  useDocumentTitle('Help Centre');
  return <Container className="content-page help-page"><EditorialPageHeader eyebrow="CUSTOMER CARE / HELP CENTRE" title="Here when you need us." intro="Browse common questions. Answers that depend on unconfirmed policies are marked clearly."/><FaqAccordion/><div className="help-contact"><div><p className="eyebrow">STILL NEED HELP?</p><h2>Talk to our team</h2><p>Public contact channels are provisional and require reconfirmation.</p></div><Link className="button button--primary" to="/contact/">Contact NAMeless <ArrowRight size={16}/></Link></div></Container>;
}
