import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getJournalReference, journalReferences } from '../../data/businessContent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';
import { ArticleCard } from '../../components/content/ArticleCard';

export function JournalPage() {
  useDocumentTitle('Journal');
  return <Container className="content-page journal-page"><EditorialPageHeader eyebrow="THE DENIM PROJECT / JOURNAL" title="Denim, considered." intro="Notes and stories from the NAMeless archive. Article titles and publication dates are listed from public references; original copy and images await approval."/><div className="journal-grid">{journalReferences.map((article) => <ArticleCard key={article.slug} article={article}/>)}</div></Container>;
}

export function JournalArticlePage() {
  const { slug = '' } = useParams();
  const article = getJournalReference(slug);
  useDocumentTitle(article?.title ?? 'Journal article unavailable');
  if (!article) return <Container className="content-page"><Link className="back-link" to="/journal/"><ArrowLeft size={15}/> Journal</Link><EditorialPageHeader eyebrow="JOURNAL / NOT FOUND" title="This story isn’t available." intro="No approved article record matches this address."/><Link className="underlined-link" to="/journal/">Return to journal <ArrowRight size={15}/></Link></Container>;
  return <Container className="content-page article-detail"><Link className="back-link" to="/journal/"><ArrowLeft size={15}/> All journal stories</Link><EditorialPageHeader eyebrow="THE DENIM PROJECT / JOURNAL" title={article.title} intro={`Published ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${article.publishedOn}T12:00:00`))}`} /><div className="article-detail__visual" role="img" aria-label="Approved article image pending"><span>ARTICLE IMAGE PENDING APPROVAL</span></div><section className="article-content-pending" role="status"><p className="eyebrow">ARTICLE CONTENT</p><h2>Original editorial copy is not available.</h2><p>This article title and publication date were found in public reference research. The original article content, author details and image permissions have not been supplied, so the article is not reproduced here.</p></section><section className="related-articles"><p className="eyebrow">FROM THE JOURNAL</p><h2>More stories</h2><div className="journal-grid">{journalReferences.filter((item) => item.slug !== article.slug).slice(0, 2).map((item) => <ArticleCard key={item.slug} article={item}/>)}</div></section></Container>;
}
