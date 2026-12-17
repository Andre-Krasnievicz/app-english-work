import { NextResponse } from "next/server";
import { listHomeworks } from "@/lib/store";
import { toSummary } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** GET /api/homeworks: the student's list. */
export async function GET() {
  const items = await listHomeworks();
  return NextResponse.json(items.map(({ homework, submission }) => toSummary(homework, submission)));
}
