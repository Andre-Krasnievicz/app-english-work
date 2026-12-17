"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import QuestionSheet from "@/components/QuestionSheet";
import { parseHomework } from "@/lib/parser";
import { api, plural } from "@/lib/client";
import type { Homework } from "@/lib/types";

const DRAFT_KEY = "eh-teacher-draft";

const PLACEHOLDER = `Choose the correct option.

1. She ___ to school yesterday.
a) go
b) went *
c) goes

2. They ___ watching TV now. a) is b) are * c) am

3. Write one sentence about your weekend.`;

export default function NewHomework() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Keep an unpublished draft in this browser.
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
      if (d) {
        setTitle(d.title ?? "");
        setText(d.text ?? "");
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, text }));
    } catch {}
  }, [title, text]);

  const parsed = useMemo(() => parseHomework(text), [text]);
  const choice = parsed.questions.filter((q) => q.options.length).length;
  const withKey = parsed.questions.filter((q) => q.options.length && q.correct !== null).length;

  async function publish() {
    setError("");
    if (!parsed.questions.length) {
      setError("No numbered questions found (1., 2., …).");
      return;
    }
    setBusy(true);
    try {
      const hw = await api<Homework>("/api/teacher/homeworks", {
        method: "POST",
        body: JSON.stringify({ title, text }),
      });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      router.push(`/teacher/homework/${hw.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="split">
      <section>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Simple past – lesson 12" />
        </div>
        <div className="field">
          <label htmlFor="text">Paste the homework</label>
          <div className="help">
            Number the questions (<code>1.</code>) and letter the options (<code>a)</code>). Mark the correct one with <code>*</code> at the end. A
            question with no options becomes a written answer.
            <br />
            Story: write blanks as <code>(1) ____</code> and add <code>Word Bank: in, on, at</code> (each word used once) or{" "}
            <code>--Word Bank: in, on, at</code> (words can repeat). Optional key at the end: <code>Answers: 1. in, 2. on</code>.
          </div>
          <textarea id="text" className="mono" value={text} onChange={(e) => setText(e.target.value)} placeholder={PLACEHOLDER} />
        </div>
        <div className="bar">
          <button className="primary" onClick={publish} disabled={busy || !parsed.questions.length}>
            {busy ? "Publishing…" : "Publish homework"}
          </button>
          <span className="status">
            {parsed.story ? plural(parsed.questions.length, "blank", "blanks") : plural(parsed.questions.length, "question", "questions")}
            {parsed.story?.wordBank ? ` · ${plural(parsed.story.wordBank.words.length, "word", "words")} in the bank` : ""}
            {choice ? ` · answer key for ${withKey} of ${choice}` : ""}
          </span>
        </div>
        {parsed.warnings.length ? (
          <ul className="warn">
            {parsed.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        ) : null}
        {error ? <p className="err">{error}</p> : null}
      </section>

      <section>
        <div className="sticky">
          <label>Preview: what the student will see</label>
          {text.trim() ? (
            <QuestionSheet
              title={title.trim() || "Homework"}
              intro={parsed.intro}
              questions={parsed.questions}
              story={parsed.story}
              mode="preview"
            />
          ) : (
            <article className="sheet">
              <div className="empty">The preview shows up as you type.</div>
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
