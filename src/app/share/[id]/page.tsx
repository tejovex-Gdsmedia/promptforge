"use client";
import { useEffect, useState, use } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Copy, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast, Toaster } from "sonner";
import GlassCard from "@/components/shared/GlassCard";
import NoiseOverlay from "@/components/shared/NoiseOverlay";

interface PublicPrompt {
  id: string;
  profession: string;
  input: string;
  output: string;
  created_at: string;
}

export default function SharedPromptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [prompt, setPrompt] = useState<PublicPrompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/public/prompts/${id}`)
      .then((res) => {
        if (!res.ok) {
          setNotFound(true);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.prompt) setPrompt(data.prompt);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-void text-text-primary overflow-x-hidden">
      <Toaster theme="light" position="top-right" />
      <NoiseOverlay />
      <main className="relative z-10 max-w-3xl mx-auto px-6 pt-20 pb-20">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-10">
          <Sparkles className="w-4 h-4" /> PromptForge
        </Link>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-6 h-6 animate-spin text-text-muted" />
          </div>
        ) : notFound || !prompt ? (
          <GlassCard className="p-10 text-center">
            <p className="text-text-muted text-lg">This shared prompt doesn&apos;t exist or is no longer shared.</p>
          </GlassCard>
        ) : (
          <>
            <div className="mb-8">
              <span className="text-xs px-2.5 py-1 rounded-full bg-glass text-text-secondary uppercase tracking-wide">
                {prompt.profession}
              </span>
              <h1 className="font-serif text-3xl md:text-4xl font-medium mt-4 mb-2">Shared Prompt</h1>
              <p className="text-text-secondary">{prompt.input}</p>
            </div>

            <GlassCard className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-text-muted tracking-wide uppercase">Forged Output</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(prompt.output);
                    toast.success("Copied to clipboard!");
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-glass border border-glass-border hover:border-text-primary transition-all text-text-secondary flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="text-sm text-text-secondary leading-relaxed space-y-3 [&_strong]:text-text-primary [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_p]:mb-3 [&_p:last-child]:mb-0">
                <ReactMarkdown>{prompt.output}</ReactMarkdown>
              </div>
            </GlassCard>

            <div className="mt-10 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full font-medium text-sm hover:bg-blue-700 transition-all"
              >
                Forge your own prompt with PromptForge
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
