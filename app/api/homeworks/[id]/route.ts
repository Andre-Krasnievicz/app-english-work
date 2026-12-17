import { NextResponse } from "next/server";
import { getHomework } from "@/lib/store";
import { toStudent } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** GET /api/homeworks/:id: one homework for the student (no answer key before submitting). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await getHomework(id);
  if (!found) return NextResponse.json({ error: "Homework not found." }, { status: 404 });
  return NextResponse.json(toStudent(found.homework, found.submission));
}
