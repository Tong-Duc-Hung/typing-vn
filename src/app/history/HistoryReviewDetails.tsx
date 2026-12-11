"use client";

import type { ReactNode, SyntheticEvent } from "react";

type Props = {
  activityLabel: string;
  className: string;
  panelClassName: string;
  children: ReactNode;
};

export default function HistoryReviewDetails({ activityLabel, className, panelClassName, children }: Props) {
  function closeOtherReviews(event: SyntheticEvent<HTMLDetailsElement>) {
    const current = event.currentTarget;
    if (!current.open) return;

    const historyTable = current.closest(".hx-log-card, .hx-table-card");
    historyTable?.querySelectorAll<HTMLDetailsElement>("details.hx-review[open]").forEach((details) => {
      if (details !== current) details.open = false;
    });
  }

  return (
    <details name="history-review" className={className} onToggle={closeOtherReviews}>
      <summary aria-label={`Xem lại ${activityLabel}`}>◉ <span>Xem lại</span></summary>
      <div className={panelClassName}>{children}</div>
    </details>
  );
}
