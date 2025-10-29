"use client";
import { useState } from "react";
import { askAgent } from "@/lib/api";
import { FaUserAlt } from "react-icons/fa";
import { SiProbot } from "react-icons/si";
import DocumentManager from "@/components/DocumentManager";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Message = {
  role: "user" | "bot";
  text: string;
};

export default function ChatPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const sessionId = "user-123"; 

  async function handleAsk() {
    if (!question) return;
    setMessages(prev => [...prev, { role: "user", text: question }]);
    const res = await askAgent(question, sessionId);
    setMessages(prev => [...prev, { role: "bot", text: res.answer }]);
    setQuestion("");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#3b1c32] to-black relative overflow-hidden">
      {/* Animated Background Elements */}
      {/* <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-15 animate-pulse delay-2000"></div>
      </div> */}

      <div className="relative z-10 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          {/* Go Back Button */}
          <div className="relative z-20 max-w-4xl mx-auto px-6 mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-300 shadow-md"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent">
              💬 Intelligent RAG Agent Chat
            </h1>
          </div>
          
          {/* Messages Container */}
          <div
            className={`${messages.length <= 0 ? "hidden max-h-0" : "h-[60vh] transition-all duration-300"} 
            bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 overflow-y-auto shadow-2xl mb-6`}
          >
            {messages.map((m, i) => (
              <div key={i} className="flex items-start gap-4 py-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                  m.role === "user" 
                    ? "bg-gradient-to-r from-blue-500 to-cyan-500" 
                    : "bg-gradient-to-r from-purple-500 to-pink-500"
                }`}>
                  <span className="text-white text-sm">
                    {m.role === "user" ? <FaUserAlt /> : <SiProbot />}
                  </span>
                </div>
                <div
                  className={`flex-1 p-4 rounded-2xl shadow-lg ${
                    m.role === "user" 
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white" 
                      : "bg-white/15 backdrop-blur-sm border border-white/20 text-white"
                  }`}
                >
                  <span className="leading-relaxed">{m.text}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Input Section */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl mb-6">
            <div className="flex gap-4">
              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 h-14 px-6 bg-white/10 backdrop-blur-sm border border-white/30 rounded-2xl text-white placeholder:text-white/50 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-300"
              />
              <button
                onClick={handleAsk}
                className="px-8 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
              >
                Ask
              </button>
            </div>
          </div>

          {/* Document Manager */}
          <div>
            <DocumentManager />
          </div>
        </div>
      </div>
    </div>
  );
}