export type Question = {
  text: string;
  options: string[];
  /** Index of the correct option, or null when there is no answer key (or for written questions). */
  correct: number | null;
};

export type Homework = {
  id: string;
  title: string;
  intro: string;
  questions: Question[];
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
