import type { ParsedHomework } from "./parser";
import type { Answers, Question, Story, StoryPiece } from "./types";

const HAS_BLANK = /\(\s*\d{1,3}\s*\)\s*_{2,}/;
const BLANK = /\(\s*(\d{1,3})\s*\)\s*_{2,}/g;
const WORD_BANK = /^(--)?\s*word\s*bank\s*:\s*(.*)$/i;
const ANSWER_KEY = /^(?:answers?|answer\s+key)\s*:\s*(.*)$/i;
const KEY_ENTRY = /(\d{1,3})\s*[.)\-:=]\s*([^,;\d]+)/g;

/** Story homework has numbered blanks like "(1) ______". */
export const isStory = (text: string) => HAS_BLANK.test(text);

/** A short line with no blanks and no final punctuation, like "The Story". */
const looksLikeHeading = (line: string) => line.length <= 40 && !/[.!?:;,]$/.test(line) && !HAS_BLANK.test(line);

const splitWords = (raw: string) => {
  const seen = new Set<string>();
  const words: string[] = [];
  for (const part of raw.split(/[,;]/)) {
    const w = part.trim().replace(/\.+$/, "").trim();
    if (w && !seen.has(w.toLowerCase())) {
      seen.add(w.toLowerCase());
      words.push(w);
    }
  }
  return words;
};

/**
 * Turns a story with numbered blanks into one question per blank.
 *
 *   Read the story and fill in the blanks.   <- intro (anything before the word bank / first blank)
 *   Word Bank: in, on, at, next to           <- each word used once; "--Word Bank:" lets words repeat
 *
 *   He lives (1) ______ London, (2) ______   <- blank lines separate paragraphs
 *   the river.
 *
 *   Answers: 1. in, 2. near                  <- optional answer key, never sent to the student
 *
 * Without a word bank, each blank is a written answer.
 */
export function parseStory(text: string): ParsedHomework {
  const story: Story = { wordBank: null, paragraphs: [] };
  const questions: Question[] = [];
  const warnings: string[] = [];
  const byLabel = new Map<number, number>();
  const key: [number, string][] = [];
  let intro = "";
  let phase: "intro" | "story" | "key" = "intro";
  let bankOnNextLine = false;
  let para: StoryPiece[] | null = null;

  const endParagraph = () => {
    if (para?.length) story.paragraphs.push(para);
    para = null;
  };
  const pushText = (p: StoryPiece[], s: string) => {
    if (!s) return;
    const last = p.length - 1;
    if (last >= 0 && typeof p[last] === "string") p[last] += s;
    else p.push(s);
  };
  const readKey = (s: string) => {
    for (const m of s.matchAll(KEY_ENTRY)) {
      const answer = m[2].trim().replace(/\.+$/, "").trim();
      if (answer) key.push([Number(m[1]), answer]);
    }
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (phase === "key") {
      readKey(line);
      continue;
    }

    if (bankOnNextLine && line) {
      bankOnNextLine = false;
      if (story.wordBank) story.wordBank.words = splitWords(line);
      continue;
    }

    const km = line.match(ANSWER_KEY);
    if (km) {
      endParagraph();
      phase = "key";
      readKey(km[1]);
      continue;
    }

    const bm = line.match(WORD_BANK);
    if (bm && !story.wordBank) {
      endParagraph();
      story.wordBank = { words: splitWords(bm[2]), reusable: !!bm[1] };
      bankOnNextLine = !bm[2].trim();
      phase = "story";
      continue;
    }

    if (phase === "intro" && HAS_BLANK.test(line)) phase = "story";

    if (phase === "intro") {
      if (line) intro += (intro ? "\n" : "") + line;
      continue;
    }

    if (!line) {
      endParagraph();
      continue;
    }

    if (!para && looksLikeHeading(line)) {
      story.paragraphs.push([line]);
      continue;
    }

    const p: StoryPiece[] = para ?? [];
    if (para) pushText(p, "\n");
    para = p;
    let at = 0;
    for (const m of line.matchAll(BLANK)) {
      pushText(p, line.slice(at, m.index));
      const label = Number(m[1]);
      if (!byLabel.has(label)) byLabel.set(label, questions.length);
      p.push(questions.length);
      questions.push({ text: `Blank ${label}`, options: [], correct: null });
      at = m.index + m[0].length;
    }
    pushText(p, line.slice(at));
  }
  endParagraph();

  const bank = story.wordBank;
  if (bank && !bank.words.length) {
    story.wordBank = null;
    warnings.push("The word bank is empty: the blanks became written answers.");
  }
  const words = story.wordBank?.words ?? [];
  for (const q of questions) q.options = [...words];

  const keyedWords = new Map<number, number>();
  for (const [label, answer] of key) {
    const qi = byLabel.get(label);
    if (qi === undefined) {
      warnings.push(`Answer key: there is no blank (${label}).`);
      continue;
    }
    if (!words.length) continue;
    const wi = words.findIndex((w) => w.toLowerCase() === answer.toLowerCase());
    if (wi < 0) {
      warnings.push(`Answer key: "${answer}" for blank (${label}) is not in the word bank.`);
      continue;
    }
    questions[qi].correct = wi;
    keyedWords.set(wi, (keyedWords.get(wi) ?? 0) + 1);
  }
  if (key.length && !words.length) {
    warnings.push("Without a word bank the blanks are written answers, so the answer key isn't used for grading.");
  }

  if (story.wordBank && !story.wordBank.reusable) {
    if (questions.length > words.length) {
      warnings.push(
        `${questions.length} blanks but only ${words.length} words, and each word can be used once. Start the line with "--Word Bank:" to let words repeat.`,
      );
    }
    const repeated = [...keyedWords].filter(([, n]) => n > 1).map(([wi]) => `"${words[wi]}"`);
    if (repeated.length) {
      warnings.push(`The answer key repeats ${repeated.join(", ")}, but each word can be used once. Use "--Word Bank:" to let words repeat.`);
    }
  }

  return { intro, questions, story, warnings };
}

/** Word index -> index of the blank already using it. Only numeric (word bank) answers count. */
export function usedWords(answers: Answers): Map<number, number> {
  const used = new Map<number, number>();
  for (const [k, v] of Object.entries(answers)) {
    if (typeof v === "number" && !used.has(v)) used.set(v, Number(k));
  }
  return used;
}

/** A one-line paragraph like "The Story" shows as a heading. */
export function isHeading(paragraph: StoryPiece[]): paragraph is [string] {
  const [only] = paragraph;
  return paragraph.length === 1 && typeof only === "string" && !only.includes("\n") && looksLikeHeading(only);
}
