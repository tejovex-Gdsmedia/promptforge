import { NextResponse } from "next/server";
import { getPublicPrompt } from "@/lib/db/prompts";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const prompt = await getPublicPrompt(id);
  if (!prompt) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ prompt });
}
