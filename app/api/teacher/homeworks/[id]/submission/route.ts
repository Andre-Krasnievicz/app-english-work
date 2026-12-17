import { NextResponse } from "next/server";
import { reopenHomework } from "@/lib/store";

/** DELETE /api/teacher/homeworks/:id/submission: reopens the homework so the student can answer again. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await reopenHomework(id);
  if (!ok) return NextResponse.json({ error: "Nothing to reopen." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
