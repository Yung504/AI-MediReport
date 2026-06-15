import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, RefreshCw, HelpCircle, Activity } from "lucide-react";
import { ChatMessage, TranslationResult } from "../types";

interface DoctorChatProps {
  reportContext: TranslationResult;
}

export default function DoctorChat({ reportContext }: DoctorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested prompt chips relevant to medical summaries
  const promptChips = [
    "What specific laboratory values here suggest vitamins deficiency?",
    "Could you simplify the high/abnormal scores found in this report?",
    "What lifestyle or dietary upgrades can help balance these values?",
    "Write a short, quick bullet point list I can read directly to my GP."
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    setErrorMsg("");
    const userMessageTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newUserMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: userMessageTime,
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputMsg("");
    setIsSending(true);

    try {
      // Map existing messages to history payload expected by Express backend
      const chatHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reportContext,
          chatHistory,
          userMessage: textToSend,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response from AI agent.");
      }

      const data = await res.json();
      const assistantMessageTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      const newAssistantMsg: ChatMessage = {
        id: "a-" + Date.now(),
        role: "assistant",
        content: data.reply,
        timestamp: assistantMessageTime,
      };

      setMessages((prev) => [...prev, newAssistantMsg]);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong. Let's try again.");
    } finally {
      setIsSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  // Load a welcoming introduction on mount
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: `Hi there! I am your AI Patient Guidance Assistant. I have completely reviewed your translated document. 

Feel free to ask me anything about the results! For example:
- "Why shows up as high/abnormal?"
- "What diets or supplements balance these findings?"
- "What symptoms should I monitor?"

*Disclaimer: I provide education, not clinical diagnosis. Keep in touch with your GP.*`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
    }
  }, []);

  return (
    <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-4 md:p-6 flex flex-col h-[520px]">
      <div className="flex items-center gap-2 mb-3 border-b border-slate-200/60 pb-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
          <MessageSquare className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">Follow-up AI Consult Chat</h4>
          <p className="text-[10px] text-slate-400 font-medium leading-none">Consult details securely in friendly layman terms</p>
        </div>
      </div>

      {/* Messages body scrolling */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 scrollbar-thin">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 max-w-[85%] ${
              m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar block */}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 select-none ${
                m.role === "user"
                  ? "bg-slate-800 text-white"
                  : "bg-blue-600 text-white shadow-xs"
              }`}
            >
              {m.role === "user" ? <User className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
            </div>

            <div className="space-y-1">
              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-slate-800 text-white rounded-tr-none"
                    : "bg-white text-slate-700 border border-slate-100 rounded-tl-none shadow-xs"
                }`}
              >
                {m.content}
              </div>
              <span className="text-[9px] text-slate-400 font-semibold uppercase block px-1 tracking-widest text-right">
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-start gap-3 max-w-[80%]">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3 bg-white border border-slate-200/60 rounded-2xl rounded-tl-none text-xs text-slate-400 font-medium flex items-center gap-2 shadow-xs">
              <span>Physician Assistant is formulating insights...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="text-xxs text-rose-600 font-medium bg-rose-50 border border-rose-100 p-2.5 rounded-xl text-center">
            {errorMsg}
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompting chips */}
      {messages.length <= 2 && (
        <div className="mb-3 space-y-1.5">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Suggested inquiries:</p>
          <div className="flex flex-wrap gap-1.5">
            {promptChips.map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(chip)}
                disabled={isSending}
                className="px-2.5 py-1.5 text-[10px] bg-white border border-slate-200/80 rounded-full text-slate-600 font-medium hover:border-blue-500 hover:text-blue-700 active:scale-95 transition-all cursor-pointer truncate max-w-xs block shadow-xxs"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input row submission */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputMsg);
        }}
        className="relative"
      >
        <input
          type="text"
          placeholder="Ask a health or lifestyle question about your lab results..."
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          disabled={isSending}
          className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-2xl text-xs sm:text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 shadow-sm transition-all"
        />
        <button
          type="submit"
          disabled={!inputMsg.trim() || isSending}
          className={`absolute right-1.5 top-1.5 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            !inputMsg.trim() || isSending
              ? "text-slate-300"
              : "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/15 active:scale-95"
          }`}
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
    </div>
  );
}
