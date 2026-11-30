import { NextResponse } from "next/server";
import { buildStructuredPrompt } from "@/lib/promptBuilder";
import { getCurrentUserId } from "@/lib/supabase/server";
import { isRateLimited } from "@/lib/rateLimit";

const MAX_IDEA_LENGTH = 2000;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`generate:${userId}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment before forging another prompt." },
      { status: 429 }
    );
  }

  const { profession, input } = await req.json();

  if (!input || !String(input).trim()) {
    return NextResponse.json({ error: "Please provide an idea to generate a prompt." }, { status: 400 });
  }

  if (String(input).length > MAX_IDEA_LENGTH) {
    return NextResponse.json(
      { error: `Your idea is too long (max ${MAX_IDEA_LENGTH} characters).` },
      { status: 400 }
    );
  }

  try {
    const { category, raw_idea, generated_prompt, word_count, model_compatibility } = await buildStructuredPrompt(
      profession,
      input
    );

    return NextResponse.json({
      result: generated_prompt,
      category,
      raw_idea,
      generated_prompt,
      word_count,
      model_compatibility,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: "AI generation failed: " + message }, { status: 502 });
  }
}
