import { NextResponse } from "next/server";
import { setPromptPublic } from "@/lib/db/prompts";
import { getCurrentUserId } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const ok = await setPromptPublic(id, userId, true);
  if (!ok) {
    return NextResponse.json({ error: "Failed to create share link" }, { status: 500 });
  }
  return NextResponse.json({ id, is_public: true });
}
