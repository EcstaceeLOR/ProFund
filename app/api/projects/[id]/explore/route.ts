import { NextResponse } from "next/server";
import { getResearchExplorer } from "@/lib/research-matching";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const explorer = await getResearchExplorer(params.id);
  if (!explorer.available) return NextResponse.json({ error: "The research explorer needs a connected database." }, { status: 503 });
  if (explorer.notFound) return NextResponse.json({ error: "Published project not found." }, { status: 404 });
  return NextResponse.json(explorer.result);
}
