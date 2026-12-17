"use client";

import type { Answers, Question, Story } from "@/lib/types";
import StoryBody from "./StoryBody";

const LETTERS = "abcdefgh";

export type SheetMode =
  /** Teacher preview: shows the answer key, nothing clickable. */
  | "preview"
  /** Student answering. */
  | "answer"
  /** After submitting: answers locked, right/wrong marked. */
  | "review";

type Props = {
  title: string;
  intro?: string;
  questions: Question[];
  /** Story homework: the questions are its blanks. */
  story?: Story | null;
  mode: SheetMode;
  answers?: Answers;
  onChange?: (index: number, value: number | string) => void;
  children?: React.ReactNode;
};

export default function QuestionSheet({ title, intro, questions, story, mode, answers = {}, onChange, children }: Props) {
  return (
    <article className="sheet">
      <h2>{title || "Homework"}</h2>
      {intro ? <p className="intro">{intro}</p> : null}

      {questions.length === 0 ? <div className="empty">No questions found.</div> : null}

      {story ? <StoryBody story={story} questions={questions} mode={mode} answers={answers} onChange={onChange} /> : null}

      {!story && questions.map((q, i) => {
        const pick = answers[String(i)];
        const hasKey = q.correct !== null;
        return (
          <div className="q" key={i}>
            <p>
              <b>{i + 1}.</b>
              {q.text}
            </p>

            {q.options.length ? (
              <div className="opts">
                {q.options.map((opt, j) => {
                  let cls = "opt";
                  if (mode === "review" && hasKey) {
                    if (j === q.correct) cls += " right";
                    else if (j === pick) cls += " wrong";
                  }
                  if (mode === "preview" && j === q.correct) cls += " right";
                  return (
                    <button
                      key={j}
                      type="button"
                      className={cls}
                      aria-pressed={pick === j}
                      disabled={mode !== "answer"}
                      onClick={() => onChange?.(i, j)}
                    >
                      <span>{LETTERS[j]})</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <textarea
                rows={2}
                value={typeof pick === "string" ? pick : ""}
                disabled={mode !== "answer"}
                placeholder={mode === "answer" ? "Write your answer…" : mode === "preview" ? "Student's written answer" : "No answer"}
                onChange={(e) => onChange?.(i, e.target.value)}
              />
            )}

            {mode === "preview" && q.options.length > 0 && !hasKey ? (
              <div className="key" style={{ color: "var(--soft)" }}>No answer key: add * at the end of the correct option.</div>
            ) : null}
          </div>
        );
      })}

      {children}
    </article>
  );
}
