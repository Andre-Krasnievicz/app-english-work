import { NextResponse } from "next/server";
import { deleteHomework, getHomework } from "@/lib/store";
import { grade } from "@/lib/grade";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/teacher/homeworks/:id: full homework with answer key and the student's submission. */
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const found = await getHomework(id);
  if (!found) return NextResponse.json({ error: "Homework not found." }, { status: 404 });
  const { homework, submission } = found;
  return NextResponse.json({
    ...homework,
    submission,
    grade: submission ? grade(homework, submission.answers) : null,
  });
}

/** DELETE /api/teacher/homeworks/:id */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const ok = await deleteHomework(id);
  if (!ok) return NextResponse.json({ error: "Homework not found." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
