"use client";

import { isHeading, usedWords } from "@/lib/story";
import type { Answers, Question, Story } from "@/lib/types";
import type { SheetMode } from "./QuestionSheet";

type Props = {
  story: Story;
  questions: Question[];
  mode: SheetMode;
  answers: Answers;
  onChange?: (index: number, value: number | string) => void;
};

type BlankProps = {
  index: number;
  question: Question;
  mode: SheetMode;
  pick: number | string | undefined;
  /** Word index -> blank using it, for single-use word banks. */
  used: Map<number, number> | null;
  onChange?: (index: number, value: number | string) => void;
};

const EMPTY = "______";

function Blank({ index, question, mode, pick, used, onChange }: BlankProps) {
  const label = <b>({index + 1})</b>;
  const words = question.options;
  const key = question.correct;

  // No word bank: the student writes the word.
  if (!words.length) {
    const written = typeof pick === "string" ? pick : "";
    return (
      <span className="blank">
        {label}
        {mode === "answer" ? (
          <input
            type="text"
            aria-label={`Blank ${index + 1}`}
            className={written ? "on" : undefined}
            value={written} onChange={(e) => onChange?.(index, e.target.value)} />
        ) : (
          <span className="fill">{written || EMPTY}</span>
        )}
      </span>
    );
  }

  if (mode === "answer") {
    return (
      <span className="blank">
        {label}
        <select
          aria-label={`Blank ${index + 1}`}
          className={typeof pick === "number" ? "on" : undefined}
          value={typeof pick === "number" ? String(pick) : ""}
          onChange={(e) => onChange?.(index, e.target.value === "" ? "" : Number(e.target.value))}
        >
          <option value="">Choose…</option>
          {words.map((w, j) => {
            const by = used?.get(j);
            const taken = by !== undefined && by !== index;
            return (
              <option key={j} value={j} disabled={taken}>
                {taken ? `${w} (used)` : w}
              </option>
            );
          })}
        </select>
      </span>
    );
  }

  if (mode === "preview") {
    return (
      <span className="blank">
        {label}
        <span className={key !== null ? "fill right" : "fill"}>{key !== null ? words[key] : EMPTY}</span>
      </span>
    );
  }

  const picked = typeof pick === "number" ? words[pick] : undefined;
  const right = key !== null && pick === key;
  const cls = key === null ? "fill" : right ? "fill right" : "fill wrong";
  return (
    <span className="blank">
      {label}
      <span className={cls}>{picked ?? EMPTY}</span>
      {key !== null && !right ? <span className="fix">{words[key]}</span> : null}
    </span>
  );
}

/** A story with its word bank, where each blank is one of the homework's questions. */
export default function StoryBody({ story, questions, mode, answers, onChange }: Props) {
  const bank = story.wordBank;
  const used = bank && !bank.reusable ? usedWords(answers) : null;

  return (
    <div className="story">
      {bank ? (
        <section className="bank" aria-label="Word bank">
          <div className="bankHead">
            <b>Word bank</b>
            <small>{bank.reusable ? "Words can be used more than once." : "Each word can be used only once."}</small>
          </div>
          <ul>
            {bank.words.map((w, j) => (
              <li key={j} className={used?.has(j) ? "used" : undefined}>
                {w}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {story.paragraphs.map((para, p) =>
        isHeading(para) ? (
          <h3 key={p}>{para[0]}</h3>
        ) : (
          <p key={p}>
            {para.map((piece, k) =>
              typeof piece === "string" ? (
                piece
              ) : questions[piece] ? (
                <Blank
                  key={k}
                  index={piece}
                  question={questions[piece]}
                  mode={mode}
                  pick={answers[String(piece)]}
                  used={used}
                  onChange={onChange}
                />
              ) : null,
            )}
          </p>
        ),
      )}
    </div>
  );
}
