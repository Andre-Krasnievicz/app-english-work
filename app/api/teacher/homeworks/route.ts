import { NextResponse } from "next/server";
import { createHomework, listHomeworks } from "@/lib/store";
import { parseHomework } from "@/lib/parser";
import { toSummary } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** GET /api/teacher/homeworks: the teacher's list, with delivery status and score. */
export async function GET() {
  const items = await listHomeworks();
  return NextResponse.json(items.map(({ homework, submission }) => toSummary(homework, submission)));
}

/** POST /api/teacher/homeworks  body: { title, text }: the text is parsed on the server. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 200) : "";
  const text = typeof body?.text === "string" ? body.text.slice(0, 50_000) : "";

  const parsed = parseHomework(text);
  if (!parsed.questions.length) {
    return NextResponse.json({ error: "No numbered questions found (1., 2., …)." }, { status: 400 });
  }

  const { intro, questions, story } = parsed;
  const hw = await createHomework({ title: title || "Homework", intro, questions, story });
  return NextResponse.json(hw, { status: 201 });
}
