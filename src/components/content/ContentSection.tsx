import type { PropsWithChildren } from 'react';

export function ContentSection({ eyebrow, title, children, className = '' }: PropsWithChildren<{ eyebrow?: string; title?: string; className?: string }>) {
  return <section className={`content-section ${className}`.trim()}>{eyebrow && <p className="eyebrow">{eyebrow}</p>}{title && <h2>{title}</h2>}{children}</section>;
}
