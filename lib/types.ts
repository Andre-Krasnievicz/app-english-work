export type Question = {
  text: string;
  options: string[];
  /** Index of the correct option, or null when there is no answer key (or for written questions). */
  correct: number | null;
};

/** A piece of a story paragraph: plain text, or the index of the question that fills that blank. */
export type StoryPiece = string | number;

export type WordBank = {
  words: string[];
  /** The teacher wrote "--Word Bank:": a word may fill more than one blank. */
  reusable: boolean;
};

/** Fill-in-the-blanks story. Each blank is a question whose options are the word bank (or a written answer without one). */
export type Story = {
  wordBank: WordBank | null;
  paragraphs: StoryPiece[][];
};

export type Homework = {
  id: string;
  title: string;
  intro: string;
  questions: Question[];
  /** Set for story homework: the questions are its blanks, in order. */
  story: Story | null;
  createdAt: string;
};

/** Answer per question index: option index for multiple choice, text for written questions. */
export type Answers = Record<string, number | string>;

export type Submission = {
  homeworkId: string;
  answers: Answers;
  submittedAt: string;
};

export type Grade = { right: number; total: number };

/** What the student receives: no answer key until the homework is submitted. */
export type StudentHomework = Omit<Homework, "questions"> & {
  questions: Question[];
  submission: Submission | null;
  grade: Grade | null;
};

export type HomeworkSummary = {
  id: string;
  title: string;
  createdAt: string;
  questionCount: number;
  submittedAt: string | null;
  grade: Grade | null;
};
