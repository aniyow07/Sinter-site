import type { ReactNode } from 'react';

/** A page section with its heading and optional lead paragraph. */
export function Section({ id, title, lead, className, children }: {
  id: string; title: string; lead?: ReactNode; className?: string; children?: ReactNode;
}) {
  return (
    <section className={`section${className ? ` ${className}` : ''}`} id={id}>
      <div className="wrap">
        <h2>{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children}
    </section>
  );
}
