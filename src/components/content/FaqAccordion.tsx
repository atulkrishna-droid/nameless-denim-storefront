import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { faqCategories, faqItems } from '../../data/businessContent';

export function FaqAccordion() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const value = query.trim().toLocaleLowerCase();
    return faqItems.filter((item) => !value || `${item.category} ${item.question} ${item.answer}`.toLocaleLowerCase().includes(value));
  }, [query]);
  return <div className="faq-browser"><label className="faq-search"><Search size={17}/><span className="sr-only">Search frequently asked questions</span><input type="search" placeholder="Search questions" value={query} onChange={(event) => setQuery(event.target.value)}/></label>
    {faqCategories.map((category) => {
      const entries = filtered.filter((item) => item.category === category);
      if (!entries.length) return null;
      return <section className="faq-category" key={category}><h2>{category}</h2>{entries.map((item) => <details key={item.question} className="faq-item"><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>;
    })}
    {!filtered.length && <p className="content-empty" role="status">No questions match that search.</p>}
  </div>;
}
