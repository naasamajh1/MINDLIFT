import { useState, useRef, useEffect } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Plus, Zap, Lock, Brain, ShieldCheck } from "lucide-react";

export function AIChat() {
  const [message, setMessage] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatWithAI = useAction(api.ai.chatWithAI);
  const chatHistory = useQuery(api.ai.getAIChat, sessionId ? { sessionId } : "skip");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;
    const userMessage = message;
    setMessage("");
    setIsLoading(true);
    try {
      const res = await chatWithAI({ message: userMessage, sessionId: sessionId || undefined });
      if (!sessionId) setSessionId(res.sessionId);
    } catch { toast.error("Failed to send message. Please try again."); }
    finally { setIsLoading(false); }
  };

  const messages = chatHistory?.messages || [];

  const SUGGESTIONS = [
    "I've been feeling anxious lately",
    "How can I manage stress at work?",
    "I need help sleeping better",
    "Can you guide me through a breathing exercise?",
  ];

  return (
    <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Support Chat</h2>
          <p className="text-gray-500 text-sm mt-0.5">Your private, compassionate AI companion — available 24/7</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-600">AI Online</span>
          </div>
        </div>
      </div>

      {/* Disclaimer banner */}
      <div className="flex items-center gap-3 px-4 py-3 bg-indigo-50 border border-indigo-100 rounded-xl">
        <ShieldCheck size={18} className="text-indigo-500 flex-shrink-0" />
        <p className="text-xs text-indigo-700 leading-relaxed">
          <strong>Mental Health Only:</strong> This AI is specifically designed for mental health support. It uses Groq AI and will only answer questions related to emotional wellbeing, coping strategies, and mental health topics.
        </p>
      </div>

      {/* Chat Window */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Brain size={18} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">MindLift AI</p>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
                </span>
                <span className="text-gray-300">·</span>
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Lock size={10} /> Private & Secure
                </span>
                <span className="text-gray-300">·</span>
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Zap size={10} /> Powered by Groq
                </span>
              </div>
            </div>
          </div>
          <motion.button
            onClick={() => setSessionId(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-gray-700 text-xs font-medium transition-all"
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          >
            <Plus size={12} /> New Chat
          </motion.button>
        </div>

        {/* Messages */}
        <div className="h-[480px] overflow-y-auto px-5 py-5 space-y-4 bg-gray-50/30">
          {messages.length === 0 ? (
            <div className="space-y-5">
              {/* Welcome message */}
              <motion.div className="flex justify-start"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <div className="max-w-[80%] bg-white rounded-2xl rounded-tl-sm px-5 py-4 border border-gray-100 shadow-sm">
                  <p className="text-gray-700 text-sm leading-relaxed">
                    Hello! 💙 I'm your MindLift AI companion, here to support your mental health and emotional wellbeing. How are you feeling today? This is a completely safe and private space — you can share anything.
                  </p>
                  <p className="text-gray-400 text-xs mt-2 italic">
                    Note: I can only help with mental health related topics.
                  </p>
                </div>
              </motion.div>

              {/* Suggestion chips */}
              <motion.div
                className="flex flex-wrap gap-2 justify-center px-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {SUGGESTIONS.map((suggestion) => (
                  <motion.button
                    key={suggestion}
                    onClick={() => {
                      setMessage(suggestion);
                    }}
                    className="px-3.5 py-2 bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 rounded-full text-xs text-gray-600 hover:text-indigo-700 transition-all shadow-sm"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </motion.div>
            </div>
          ) : (
            messages.map((msg: any, idx: number) => (
              <motion.div key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}>
                <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-br-sm shadow-md"
                    : "bg-white text-gray-700 rounded-bl-sm border border-gray-100 shadow-sm"
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
              </motion.div>
            ))
          )}

          {/* Loading indicator */}
          <AnimatePresence>
            {isLoading && (
              <motion.div className="flex justify-start"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="bg-white rounded-2xl rounded-bl-sm px-5 py-4 border border-gray-100 shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    {[0, 1, 2].map(i => (
                      <motion.span key={i} className="w-2 h-2 bg-indigo-400 rounded-full"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-100 px-4 py-4 bg-white">
          <form onSubmit={handleSend} className="flex items-center gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about mental health, coping strategies, or how you're feeling..."
              disabled={isLoading}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm placeholder:text-gray-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
            <motion.button
              type="submit"
              disabled={!message.trim() || isLoading}
              className="w-11 h-11 bg-indigo-600 disabled:bg-indigo-300 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md disabled:shadow-none disabled:cursor-not-allowed transition-all"
              whileHover={message.trim() && !isLoading ? { scale: 1.08 } : {}}
              whileTap={{ scale: 0.95 }}
            >
              <Send size={18} className="text-white" />
            </motion.button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
