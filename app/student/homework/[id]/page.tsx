"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import QuestionSheet from "@/components/QuestionSheet";
import { api, formatDate, plural } from "@/lib/client";
import type { Answers, StudentHomework } from "@/lib/types";

const draftKey = (id: string) => `eh-answers-${id}`;

export default function AnswerHomeworkPage() {
  const { id } = useParams<{ id: string }>();
  const [hw, setHw] = useState<StudentHomework | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState("");
  const [warned, setWarned] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<StudentHomework>(`/api/homeworks/${id}`)
      .then((data) => {
        setHw(data);
        if (data.submission) setAnswers(data.submission.answers);
        else {
          try {
            setAnswers(JSON.parse(localStorage.getItem(draftKey(id)) ?? "{}"));
          } catch {}
        }
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  function change(i: number, value: number | string) {
    setWarned(false);
    setError("");
    setAnswers((prev) => {
      const next = { ...prev, [String(i)]: value };
      try {
        localStorage.setItem(draftKey(id), JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  async function submit() {
    if (!hw) return;
    const missing = hw.questions.filter((_, i) => answers[String(i)] === undefined || answers[String(i)] === "").length;
    if (missing && !warned) {
      setWarned(true);
      setError(`${plural(missing, "question is", "questions are")} still blank. Click again to submit anyway.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await api<StudentHomework>(`/api/homeworks/${id}/submission`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setHw(result);
      setAnswers(result.submission?.answers ?? answers);
      try {
        localStorage.removeItem(draftKey(id));
      } catch {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  if (!hw) return error ? <p className="err">{error}</p> : <p className="status">Loading…</p>;

  const done = !!hw.submission;

  return (
    <>
      <div className="head">
        <Link href="/student">← My homework</Link>
        {done ? (
          <div className="bar" style={{ marginTop: 0 }}>
            <span className="tag d">Submitted {formatDate(hw.submission!.submittedAt, true)}</span>
            {hw.grade ? (
              <span className="score">
                {hw.grade.right}/{hw.grade.total} correct
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <QuestionSheet title={hw.title} intro={hw.intro} questions={hw.questions} story={hw.story} mode={done ? "review" : "answer"} answers={answers} onChange={change}>
        {!done ? (
          <div className="bar">
            <button className="primary" onClick={submit} disabled={busy}>
              {busy ? "Submitting…" : "Submit answers"}
            </button>
            {error ? <span className="err">{error}</span> : <span className="status">Your answers are kept in this browser until you submit.</span>}
          </div>
        ) : null}
      </QuestionSheet>
    </>
  );
}
