import { NextResponse } from "next/server";
import { getHomework, submitAnswers } from "@/lib/store";
import { cleanAnswers } from "@/lib/grade";
import { toStudent } from "@/lib/serialize";

/** POST /api/homeworks/:id/submission  body: { answers: { "0": 1, "2": "text" } } */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await getHomework(id);
  if (!found) return NextResponse.json({ error: "Homework not found." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const answers = cleanAnswers(found.homework, body?.answers);
  if (!Object.keys(answers).length) {
    return NextResponse.json({ error: "Answer at least one question." }, { status: 400 });
  }

  const result = await submitAnswers(id, answers);
  if (result === null) return NextResponse.json({ error: "Homework not found." }, { status: 404 });
  if (result === "locked") {
    return NextResponse.json({ error: "This homework was already submitted. Ask your teacher to reopen it." }, { status: 409 });
  }
  return NextResponse.json(toStudent(found.homework, result), { status: 201 });
}
