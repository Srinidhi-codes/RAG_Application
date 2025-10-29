"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Play, Send, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

// ✅ Define message type
type ChatMessage = {
  role: "user" | "ai";
  text: string;
};

export default function YouTubeQAModern() {
  const [videoId, setVideoId] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [question, setQuestion] = useState("");
  // ✅ Explicitly define type here
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState("");

  // ✅ Annotate link parameter
  function extractVideoId(link: string) {
    try {
      const url = new URL(link);
      if (url.hostname.includes("youtube.com")) {
        return url.searchParams.get("v") || "";
      } else if (url.hostname.includes("youtu.be")) {
        return url.pathname.replace("/", "");
      }
      return link;
    } catch {
      return link;
    }
  }

  async function handleAsk() {
    if (!videoId || !question) return;

    const newChat: ChatMessage[] = [...chat, { role: "user", text: question }];
    setChat(newChat);
    setLoading(true);
    setCurrentAnswer("");

    try {
      const res = await fetch("http://127.0.0.1:8000/ask-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, question }),
      });

      const data = await res.json();
      const answer: string = data.answer || "No answer available.";

      // ✅ Typing animation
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
      console.error(err);
      setChat((prev) => [
        ...prev,
        { role: "ai", text: "⚠️ Error fetching answer." },
      ]);
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center py-12 px-4">
      <div className="text-center mb-16 animate-fade-in">
        <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
          <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
          <span className="text-sm font-medium text-white/90">
            AI-Powered Video Analysis
          </span>
        </div>

        <div className="flex w-full px-6 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-300 shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>

        <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight">
          YouTube Q&A
          <span className="block text-4xl mt-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Assistant
          </span>
        </h1>

        <p className="text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
          Transform any YouTube video into an interactive knowledge base. Ask
          questions and get instant, context-aware answers.
        </p>
      </div>

      <div className="flex gap-3 mb-8 w-full max-w-2xl">
        <Input
          placeholder="Paste YouTube URL or Video ID..."
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="h-12 text-lg bg-white/10 border-white/30 text-white placeholder:text-white/50"
        />
        <Button
          onClick={() => setVideoId(extractVideoId(urlInput))}
          disabled={!urlInput}
          className="h-12 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium flex items-center gap-2"
        >
          <Play className="w-5 h-5" /> Load
        </Button>
      </div>

      {videoId && (
        <div className="mb-8 w-full max-w-2xl rounded-2xl overflow-hidden shadow-lg border border-white/20">
          <iframe
            className="w-full h-72 md:h-96"
            src={`https://www.youtube.com/embed/${videoId}`}
            title="YouTube video player"
            allowFullScreen
          ></iframe>
        </div>
      )}

      {videoId && (
        <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl flex flex-col space-y-4 p-6">
          <div className="flex flex-col gap-4 h-[60vh] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-pink-400/40">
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
                      ? "bg-pink-600 text-white rounded-br-none"
                      : "bg-white/10 text-white border border-white/20 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 text-white px-3 py-2 rounded-2xl border border-white/20 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 animate-pulse text-pink-400" />
                  <span className="flex space-x-1">
                    <span className="animate-bounce">.</span>
                    <span className="animate-bounce delay-150">.</span>
                    <span className="animate-bounce delay-300">.</span>
                  </span>
                  <span>AI is thinking...</span>
                </div>
              </div>
            )}

            {currentAnswer && (
              <div className="flex justify-start">
                <div className="bg-white/10 text-white px-3 py-2 rounded-2xl border border-white/20">
                  {currentAnswer}
                  <span className="ml-1 animate-pulse">▍</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-auto">
            <Input
              placeholder="Ask about this video..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              className="flex-1 h-12 text-white bg-white/10 border-white/20 placeholder:text-white/50"
            />
            <Button
              onClick={handleAsk}
              disabled={loading || !question}
              className="h-12 px-5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-medium flex items-center gap-2"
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
        </Card>
      )}
    </div>
  );
}
