import { NextRequest, NextResponse } from "next/server";
import { getMarksForTimeline, getSubjectSummaries } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const days = parseInt(req.nextUrl.searchParams.get("days") ?? "90", 10);
  const type = req.nextUrl.searchParams.get("type") ?? "timeline";

  if (type === "summary") {
    return NextResponse.json({ summaries: getSubjectSummaries(days) });
  }

  return NextResponse.json({ marks: getMarksForTimeline(days) });
}
