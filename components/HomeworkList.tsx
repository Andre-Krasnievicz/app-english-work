"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, formatDate, plural } from "@/lib/client";
import type { HomeworkSummary } from "@/lib/types";

type Props = {
  /** API to load from: /api/homeworks (student) or /api/teacher/homeworks (teacher). */
  endpoint: string;
  /** Where each item links: `${basePath}/${id}` */
  basePath: string;
  pendingLabel: string;
  doneLabel: string;
  emptyText: React.ReactNode;
};

export default function HomeworkList({ endpoint, basePath, pendingLabel, doneLabel, emptyText }: Props) {
  const [items, setItems] = useState<HomeworkSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<HomeworkSummary[]>(endpoint).then(setItems).catch((e: Error) => setError(e.message));
  }, [endpoint]);

  if (error) return <p className="err">{error}</p>;
  if (!items) return <p className="status">Loading…</p>;
  if (!items.length) return <div className="empty">{emptyText}</div>;

  const pending = items.filter((h) => !h.submittedAt);
  const done = items.filter((h) => h.submittedAt);

  const row = (h: HomeworkSummary) => (
    <Link key={h.id} href={`${basePath}/${h.id}`} className="item">
      <span className="t">
        {h.title}
        <small>
          {formatDate(h.createdAt)} · {plural(h.questionCount, "question", "questions")}
        </small>
      </span>
      {h.grade ? (
        <span className="score">
          {h.grade.right}/{h.grade.total}
        </span>
      ) : null}
      {h.submittedAt ? <span className="tag d">Submitted</span> : <span className="tag p">Pending</span>}
    </Link>
  );

  return (
    <div className="list">
      {pending.length ? <h3>{pendingLabel}</h3> : null}
      {pending.map(row)}
      {done.length ? <h3>{doneLabel}</h3> : null}
      {done.map(row)}
    </div>
  );
}
