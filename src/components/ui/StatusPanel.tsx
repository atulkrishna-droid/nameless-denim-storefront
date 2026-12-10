import type { ReactNode } from 'react';

interface StatusPanelProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
}

export function StatusPanel({ eyebrow, title, children }: StatusPanelProps) {
  return (
    <section className="status-panel" aria-labelledby="status-title">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id="status-title">{title}</h2>
      <div className="status-panel__body">{children}</div>
    </section>
  );
}
