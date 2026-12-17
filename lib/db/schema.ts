import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Answers, Question, Story } from "../types";

export const homeworks = pgTable("homeworks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  intro: text("intro").notNull().default(""),
  questions: jsonb("questions").$type<Question[]>().notNull(),
  /** Null for regular question lists. */
  story: jsonb("story").$type<Story>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One submission per homework (one student). The primary key makes a second submission impossible. */
export const submissions = pgTable("submissions", {
  homeworkId: uuid("homework_id")
    .primaryKey()
    .references(() => homeworks.id, { onDelete: "cascade" }),
  answers: jsonb("answers").$type<Answers>().notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export type HomeworkRow = typeof homeworks.$inferSelect;
export type SubmissionRow = typeof submissions.$inferSelect;
