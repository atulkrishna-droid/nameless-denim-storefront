import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { JournalReference } from '../../data/businessContent';

export function ArticleCard({ article }: { article: JournalReference }) {
  const date = new Date(`${article.publishedOn}T12:00:00`);
  return <article className="article-card"><div className="article-card__visual" role="img" aria-label="Approved journal artwork not supplied"><span>JOURNAL<br/>IMAGE PENDING</span></div><p className="eyebrow"><time dateTime={article.publishedOn}>{new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)}</time></p><h2>{article.title}</h2><p className="article-card__status">Original article copy and imagery await approval.</p><Link className="underlined-link" to={`/journal/${article.slug}/`}>Article details <ArrowUpRight size={15}/></Link></article>;
}
