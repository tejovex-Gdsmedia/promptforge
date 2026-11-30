"use client";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("App error caught:", error);
  }, [error]);
  return (
    <div className="min-h-screen bg-void text-text-primary flex items-center justify-center p-8">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-serif">Something went wrong</h2>
        <p className="text-text-secondary">{error.message || "Unknown error occurred."}</p>
        <button onClick={reset} className="bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 transition">Try Again</button>
      </div>
    </div>
  );
}
