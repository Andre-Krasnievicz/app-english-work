import { grade } from "./grade";
import type { Homework, HomeworkSummary, StudentHomework, Submission } from "./types";

export function toSummary(homework: Homework, submission: Submission | null): HomeworkSummary {
  return {
    id: homework.id,
    title: homework.title,
    createdAt: homework.createdAt,
    questionCount: homework.questions.length,
    submittedAt: submission?.submittedAt ?? null,
    grade: submission ? grade(homework, submission.answers) : null,
  };
}

/** Student view: the answer key stays hidden until the homework has been submitted. */
export function toStudent(homework: Homework, submission: Submission | null): StudentHomework {
  return {
    ...homework,
    questions: submission ? homework.questions : homework.questions.map((q) => ({ ...q, correct: null })),
    submission,
    grade: submission ? grade(homework, submission.answers) : null,
  };
}
