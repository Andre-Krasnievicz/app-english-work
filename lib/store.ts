import "server-only";
import { desc, eq } from "drizzle-orm";
import { getDb } from "./db/client";
import { homeworks, submissions, type HomeworkRow, type SubmissionRow } from "./db/schema";
import type { Answers, Homework, Question, Story, Submission } from "./types";

const toHomework = (r: HomeworkRow): Homework => ({
  id: r.id,
  title: r.title,
  intro: r.intro,
  questions: r.questions,
  story: r.story ?? null,
  createdAt: r.createdAt.toISOString(),
});

const toSubmission = (r: SubmissionRow | null): Submission | null =>
  r ? { homeworkId: r.homeworkId, answers: r.answers, submittedAt: r.submittedAt.toISOString() } : null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validId = (id: string) => UUID.test(id);

export async function listHomeworks() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(homeworks)
    .leftJoin(submissions, eq(submissions.homeworkId, homeworks.id))
    .orderBy(desc(homeworks.createdAt));
  return rows.map((r) => ({ homework: toHomework(r.homeworks), submission: toSubmission(r.submissions) }));
}

export async function getHomework(id: string) {
  if (!validId(id)) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(homeworks)
    .leftJoin(submissions, eq(submissions.homeworkId, homeworks.id))
    .where(eq(homeworks.id, id))
    .limit(1);
  if (!row) return null;
  return { homework: toHomework(row.homeworks), submission: toSubmission(row.submissions) };
}

export async function createHomework(input: { title: string; intro: string; questions: Question[]; story: Story | null }) {
  const db = await getDb();
  const [row] = await db.insert(homeworks).values(input).returning();
  return toHomework(row);
}

export async function deleteHomework(id: string) {
  if (!validId(id)) return false;
  const db = await getDb();
  const rows = await db.delete(homeworks).where(eq(homeworks.id, id)).returning({ id: homeworks.id });
  return rows.length > 0;
}

/** Saves the student's answers. Returns null if the homework doesn't exist, "locked" if it was already submitted. */
export async function submitAnswers(id: string, answers: Answers): Promise<Submission | null | "locked"> {
  if (!validId(id)) return null;
  const db = await getDb();
  const [hw] = await db.select({ id: homeworks.id }).from(homeworks).where(eq(homeworks.id, id)).limit(1);
  if (!hw) return null;
  const [row] = await db.insert(submissions).values({ homeworkId: id, answers }).onConflictDoNothing().returning();
  return row ? toSubmission(row) : "locked";
}

/** Teacher reopens a homework so the student can answer again. */
export async function reopenHomework(id: string) {
  if (!validId(id)) return false;
  const db = await getDb();
  const rows = await db.delete(submissions).where(eq(submissions.homeworkId, id)).returning({ id: submissions.homeworkId });
  return rows.length > 0;
}
