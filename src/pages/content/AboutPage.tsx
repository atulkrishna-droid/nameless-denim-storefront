import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { brandStory } from '../../data/businessContent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';
import { ContentSection } from '../../components/content/ContentSection';

export function AboutPage() {
  useDocumentTitle('About NAMeless');
  return <Container className="content-page about-page"><EditorialPageHeader eyebrow="THE DENIM PROJECT / OUR STORY" title="A name. A point of view." intro="NAMeless is a denim-focused brand shaped by a clear beginning and an evolving idea of black denim." />
    <div className="about-timeline"><ContentSection eyebrow="2018 / THE BEGINNING" title="Torino takes shape"><p>NAMeless began with Torino Fashion Store in {brandStory.started} and its first own-label collection, Torino.</p></ContentSection><ContentSection eyebrow="2022 / A DENIM FOCUS" title="A new direction"><p>In {brandStory.evolved}, Torino evolved into NAMeless with a denim-focused vision.</p></ContentSection></div>
    <ContentSection eyebrow="THE BLACK DENIM PROJECT" title="Where the denim story turned black" className="black-denim-story"><p>{brandStory.firstDenim}</p><p>The Black Denim Project carries the brand’s first denim idea forward as a central part of its identity.</p></ContentSection>
    <ContentSection eyebrow="OUR PHILOSOPHY" title="Fit. Fabric. Finish. Individuality."><p>NAMeless describes its denim through fit, fabric, finish and individuality. Product-specific construction, materials and manufacturing details will be shared only when confirmed for each product.</p></ContentSection>
    <section className="company-note"><p className="eyebrow">OPERATING COMPANY</p><p>{brandStory.operatingCompany}</p><p>Company information is reproduced from public brand information and requires owner reconfirmation.</p></section>
    <Link className="button button--primary" to="/shop/">Explore the collections <ArrowRight size={16}/></Link>
  </Container>;
}
