import { NextResponse } from "next/server";
import { generatePrompt } from "@/lib/groq";
import { getCurrentUserId } from "@/lib/supabase/server";
import { isRateLimited } from "@/lib/rateLimit";

const MAX_PROMPT_LENGTH = 6000;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`optimize:${userId}`, RATE_LIMIT, RATE_WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment before optimizing again." },
      { status: 429 }
    );
  }

  const { prompt, instructions } = await req.json();

  if (!prompt || !String(prompt).trim()) {
    return NextResponse.json({ error: "No prompt provided to optimize." }, { status: 400 });
  }

  if (String(prompt).length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      { error: `Prompt is too long to optimize (max ${MAX_PROMPT_LENGTH} characters).` },
      { status: 400 }
    );
  }

  try {
    const optimized = await generatePrompt(
      "expert prompt engineer",
      `Original Prompt: ${prompt}\n\nOptimizing Instructions: ${instructions}\n\nRewrite the prompt to be more structured, detailed, and robust, while maintaining the intended outcome.`
    );

    return NextResponse.json({ result: optimized });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: "Optimization failed: " + message }, { status: 500 });
  }
}
