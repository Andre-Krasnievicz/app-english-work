import { isStory, parseStory } from "./story";
import type { Question, Story } from "./types";

export type ParsedHomework = {
  intro: string;
  questions: Question[];
  story: Story | null;
  /** Problems the teacher should see in the preview. They don't block publishing. */
  warnings: string[];
};

const QUESTION = /^\s*(\d+)\s*[.)\-:]\s*(.*)$/;
const OPTION = /^\s*\(?([a-hA-H])\s*[).:\-]\s*(.+)$/;
const BULLET = /^\s*[-•]\s+(.+)$/;
const INLINE_SPLIT = /\s+\(?(?=[a-h]\)\s)/i;
const CORRECT_SUFFIX = /(\s*\*|\s*✓|\s*\(x\))$/i;

function readMark(raw: string): { text: string; correct: boolean } {
  let text = raw.trim();
  let correct = false;
  if (CORRECT_SUFFIX.test(text)) {
    correct = true;
    text = text.replace(CORRECT_SUFFIX, "");
  }
  if (/^\*\s*/.test(text)) {
    correct = true;
    text = text.replace(/^\*\s*/, "");
  }
  return { text: text.trim(), correct };
}

/**
 * Turns the teacher's plain text into questions.
 *
 *   Choose the correct option.        <- intro (anything before question 1)
 *   1. She ___ to school yesterday.   <- question
 *   a) go                             <- option
 *   b) went *                         <- option marked as correct
 *   2) They ___ TV. a) is b) are *    <- options on the same line also work
 *   3. Write about your weekend.      <- no options = written answer
 *
 * Text with numbered blanks, like "(1) ______", is a story instead: see parseStory.
 */
export function parseHomework(text: string): ParsedHomework {
  if (isStory(text)) return parseStory(text);

  const out: ParsedHomework = { intro: "", questions: [], story: null, warnings: [] };
  let q: Question | null = null;

  const addOption = (raw: string) => {
    if (!q) return;
    const { text, correct } = readMark(raw);
    if (!text) return;
    if (correct) q.correct = q.options.length;
    q.options.push(text);
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const qm = line.match(QUESTION);
    if (qm) {
      q = { text: "", options: [], correct: null };
      out.questions.push(q);
      const parts = qm[2].split(INLINE_SPLIT);
      if (parts.length > 2) {
        q.text = parts[0].trim();
        for (const p of parts.slice(1)) addOption(p.replace(/^\(?[a-h]\)\s*/i, ""));
      } else {
        q.text = qm[2].trim();
      }
      continue;
    }

    const om = q && line.match(OPTION);
    if (q && om) {
      addOption(om[2]);
      continue;
    }

    const bm = q && line.match(BULLET);
    if (q && bm) {
      addOption(bm[1]);
      continue;
    }

    if (q) {
      if (q.options.length) q.options[q.options.length - 1] += " " + line;
      else q.text += (q.text ? " " : "") + line;
    } else {
      out.intro += (out.intro ? "\n" : "") + line;
    }
  }

  out.questions = out.questions.filter((x) => x.text || x.options.length);
  return out;
}
