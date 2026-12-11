import type { ReactNode } from "react";

interface PageHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
  titleId?: string;
  action?: ReactNode;
  meta?: ReactNode;
}

export default function PageHeading({ eyebrow, title, description, icon, titleId, action, meta }: PageHeadingProps) {
  return (
    <header className="practice-page-heading">
      {icon != null && <span className="practice-page-icon" aria-hidden="true">{icon}</span>}
      <div className="practice-page-heading-copy">
        <span className="practice-eyebrow">{eyebrow}</span>
        <h1 id={titleId}>{title}</h1>
        <p>{description}</p>
      </div>
      {meta}
      {action && <div className="practice-page-heading-action">{action}</div>}
    </header>
  );
}
