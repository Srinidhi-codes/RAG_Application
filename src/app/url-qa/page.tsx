"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Send, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

type ChatMessage = {
  role: "user" | "ai";
  text: string;
};

export default function URLQAModern() {
  const [urlInput, setUrlInput] = useState<string>("");
  const [question, setQuestion] = useState<string>("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentAnswer, setCurrentAnswer] = useState<string>("");

  async function handleAsk() {
    if (!urlInput || !question) return;

    // Add user question to chat
    setChat((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);
    setCurrentAnswer("");

    try {
      const res = await fetch("http://127.0.0.1:8000/ask-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput, question }),
      });

      if (!res.ok) throw new Error("Failed to fetch response from API");

      const data: { answer?: string } = await res.json();
      const answer = data.answer ?? "No answer available.";

      // Typing animation
      let i = 0;
      const interval = setInterval(() => {
        setCurrentAnswer((prev) => prev + answer.charAt(i));
        i++;
        if (i >= answer.length) {
          clearInterval(interval);
          setChat((prev) => [...prev, { role: "ai", text: answer }]);
          setCurrentAnswer("");
        }
      }, 25);

      setQuestion("");
    } catch (err) {
      console.error("Error fetching answer:", err);
      setChat((prev) => [
        ...prev,
        { role: "ai", text: "⚠️ Error fetching answer." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex flex-col items-center py-12 px-4">
      {/* Header */}
      <div className="w-full px-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-300 shadow-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
      </div>

      <h1 className="text-4xl font-bold text-white mb-6 text-center">
        🌐 Web Q&A Assistant
      </h1>

      {/* URL input */}
      <div className="flex gap-2 mb-6 w-full max-w-2xl">
        <Input
          placeholder="Enter webpage URL..."
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="h-12 text-lg bg-white/10 border-white/30 text-white placeholder:text-white/50"
        />
      </div>

      {urlInput && (
        <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4">
          {/* Chat messages */}
          <div className="flex flex-col gap-4 h-[60vh] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-indigo-400/40">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-white/10 text-white border border-white/20 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Typing animation */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 text-white px-3 py-2 rounded-2xl border border-white/20 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 animate-pulse text-indigo-400" />
                  <span className="flex space-x-1">
                    <span className="animate-bounce">.</span>
                    <span className="animate-bounce delay-150">.</span>
                    <span className="animate-bounce delay-300">.</span>
                  </span>
                  <span>AI is thinking...</span>
                </div>
              </div>
            )}

            {/* Live answer typing */}
            {currentAnswer && (
              <div className="flex justify-start">
                <div className="bg-white/10 text-white px-3 py-2 rounded-2xl border border-white/20">
                  {currentAnswer}
                  <span className="ml-1 animate-pulse">▍</span>
                </div>
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="flex gap-3 mt-auto">
            <Input
              placeholder="Ask a question about the page..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              className="flex-1 h-12 text-white bg-white/10 border-white/20 placeholder:text-white/50"
            />
            <Button
              onClick={handleAsk}
              disabled={loading || !question}
              className="h-12 px-5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Sending
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" /> Ask
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blink {
          50% {
            opacity: 0;
          }
        }
        .animate-blink {
          animation: blink 1s infinite;
        }
      `}</style>
    </div>
  );
}
