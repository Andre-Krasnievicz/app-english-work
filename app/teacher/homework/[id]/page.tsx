"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import QuestionSheet from "@/components/QuestionSheet";
import { api, formatDate } from "@/lib/client";
import type { Grade, Homework, Submission } from "@/lib/types";

type TeacherHomework = Homework & { submission: Submission | null; grade: Grade | null };

export default function TeacherHomeworkPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [hw, setHw] = useState<TeacherHomework | null>(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<"" | "reopen" | "delete">("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<TeacherHomework>(`/api/teacher/homeworks/${id}`).then(setHw).catch((e: Error) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);

  async function act(kind: "reopen" | "delete") {
    if (confirm !== kind) {
      setConfirm(kind);
      return;
    }
    setBusy(true);
    try {
      if (kind === "delete") {
        await api(`/api/teacher/homeworks/${id}`, { method: "DELETE" });
        router.push("/teacher");
        return;
      }
      await api(`/api/teacher/homeworks/${id}/submission`, { method: "DELETE" });
      setConfirm("");
      load();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  if (error) return <p className="err">{error}</p>;
  if (!hw) return <p className="status">Loading…</p>;

  const sub = hw.submission;

  return (
    <>
      <div className="head">
        <Link href="/teacher">← All homework</Link>
        <div className="bar" style={{ marginTop: 0 }}>
          {sub ? <span className="tag d">Submitted {formatDate(sub.submittedAt, true)}</span> : <span className="tag p">Waiting for the student</span>}
          {hw.grade ? (
            <span className="score">
              {hw.grade.right}/{hw.grade.total} correct
            </span>
          ) : null}
        </div>
      </div>

      <QuestionSheet title={hw.title} intro={hw.intro} questions={hw.questions} story={hw.story} mode={sub ? "review" : "preview"} answers={sub?.answers}>
        <div className="bar">
          {sub ? (
            <button className="ghost" onClick={() => act("reopen")} disabled={busy}>
              {confirm === "reopen" ? "Click again to reopen" : "Reopen for the student"}
            </button>
          ) : null}
          <button className="danger" onClick={() => act("delete")} disabled={busy}>
            {confirm === "delete" ? "Click again to delete" : "Delete homework"}
          </button>
        </div>
      </QuestionSheet>
    </>
  );
}
