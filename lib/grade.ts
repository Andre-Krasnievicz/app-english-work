import type { Answers, Grade, Homework } from "./types";

/** Counts right answers among the multiple-choice questions that have an answer key. */
export function grade(hw: Homework, answers: Answers): Grade | null {
  let right = 0;
  let total = 0;
  hw.questions.forEach((q, i) => {
    if (!q.options.length || q.correct === null) return;
    total++;
    if (answers[String(i)] === q.correct) right++;
  });
  return total ? { right, total } : null;
}

/** Keeps only answers that fit the homework: a valid option index, or text for written questions. */
export function cleanAnswers(hw: Homework, input: unknown): Answers {
  const out: Answers = {};
  if (!input || typeof input !== "object") return out;
  const src = input as Record<string, unknown>;
  hw.questions.forEach((q, i) => {
    const v = src[String(i)];
    if (q.options.length) {
      if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < q.options.length) out[String(i)] = v;
    } else if (typeof v === "string" && v.trim()) {
      out[String(i)] = v.slice(0, 5000);
    }
  });

  // Single-use word bank: a word fills one blank only (the first one that used it).
  const bank = hw.story?.wordBank;
  if (bank && !bank.reusable) {
    const seen = new Set<number>();
    hw.questions.forEach((_, i) => {
      const v = out[String(i)];
      if (typeof v !== "number") return;
      if (seen.has(v)) delete out[String(i)];
      else seen.add(v);
    });
  }
  return out;
}
