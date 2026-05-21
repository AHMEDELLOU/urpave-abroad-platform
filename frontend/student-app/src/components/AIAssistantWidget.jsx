import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Sparkles, Send, Loader2, RefreshCw, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { agentApi } from "../api/agentApi";

export default function AIAssistantWidget() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState("checking"); // online, degraded, offline, checking
  const [modelInfo, setModelInfo] = useState("");
  const messagesEndRef = useRef(null);

  const checkHealth = async () => {
    try {
      const data = await agentApi.getHealth();
      if (data.status === "online") {
        setAiStatus("online");
        setModelInfo(data.model);
      } else if (data.status === "offline" || data.status === "degraded") {
        setAiStatus("degraded");
        setModelInfo("Fallback Mode");
      } else {
        setAiStatus("offline");
      }
    } catch {
      setAiStatus("offline");
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  // Clear messages if logged out
  useEffect(() => {
    if (!isAuthenticated) {
      setMessages([]);
      setIsOpen(false);
    }
  }, [isAuthenticated]);

  // Set initial welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const studentName = user?.first_name ? `, ${user.first_name}` : "";
      setMessages([
        {
          id: 1,
          sender: "agent",
          text: aiStatus === "offline"
            ? "The agent service is currently unreachable. Please make sure the agent backend is running."
            : aiStatus === "degraded"
              ? `Hi${studentName}! I'm Aira. Ollama is currently offline, so I'm running in basic mode. I can still answer basic questions about study options, visas, and documents!`
              : `Hi${studentName}! I’m Aira, your Urpave Abroad AI assistant. Ask me anything about universities, visa steps, transcript uploads, or scholarships. How can I help you today?`,
          quick_replies: aiStatus !== "offline" ? ["Study Options", "Required Documents", "Visa Steps"] : []
        }
      ]);
    }
  }, [isOpen, aiStatus, messages.length, user, isAuthenticated]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text) => {
    const messageText = typeof text === "string" ? text : inputValue;
    if (!messageText.trim() || isTyping || aiStatus === "offline") return;

    const userMsg = messageText.trim();
    if (typeof text !== "string") {
      setInputValue("");
    }

    setMessages(prev => [...prev, { id: Date.now(), sender: "user", text: userMsg }]);
    setIsTyping(true);

    try {
      const history = messages.slice(-10).map(m => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text
      }));
      const userId = user?.id || "anonymous";
      const data = await agentApi.chat(userId, userMsg, history);

      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: "agent",
          text: data.reply,
          quick_replies: data.quick_replies
        }
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: "agent",
          text: "I'm having trouble connecting to the Agent Service. Please check if it's running on port 8010."
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const statusConfig = {
    online: {
      color: "bg-emerald-500",
      label: `Online • ${modelInfo || "Qwen2.5"}`,
      badge: "bg-emerald-500",
      gradient: "from-indigo-600 via-blue-600 to-blue-700"
    },
    degraded: {
      color: "bg-amber-500",
      label: "Fallback Mode",
      badge: "bg-amber-500",
      gradient: "from-amber-600 via-orange-600 to-orange-700"
    },
    offline: {
      color: "bg-red-500",
      label: "Agent Offline",
      badge: "bg-red-500",
      gradient: "from-slate-700 to-slate-800"
    },
    checking: {
      color: "bg-slate-400",
      label: "Connecting...",
      badge: "bg-slate-400 animate-pulse",
      gradient: "from-slate-600 to-slate-700"
    }
  };

  const config = statusConfig[aiStatus] || statusConfig.checking;

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-full shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white hover:scale-110 transition-transform z-50 ${isOpen ? "hidden" : "flex"}`}
      >
        <Bot className="w-6 h-6" />
        <span className={`absolute -top-1 -right-1 w-4 h-4 border-2 border-white dark:border-slate-900 rounded-full ${config.badge}`}></span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 w-80 sm:w-96 h-[520px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col overflow-hidden z-50 shadow-2xl"
          >
            {/* Header */}
            <div className={`p-5 bg-gradient-to-br ${config.gradient} text-white flex items-center justify-between shrink-0`}>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <Bot className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight">Aira AI Guide</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`w-2 h-2 rounded-full ${aiStatus === "online" || aiStatus === "degraded" ? "animate-pulse" : ""} ${config.badge}`}></span>
                    <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider">
                      {config.label}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all font-bold"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                >
                  {msg.sender === "agent" && (
                    <div className="w-7 h-7 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div className="space-y-2 max-w-[80%]">
                    <div className={`p-3.5 rounded-2xl shadow-sm border text-sm ${
                      msg.sender === "user"
                        ? "bg-blue-600 border-blue-600 text-white rounded-tr-sm"
                        : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 rounded-tl-sm text-slate-700 dark:text-slate-200"
                    }`}>
                      <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    </div>

                    {msg.quick_replies && msg.quick_replies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.quick_replies.map((qr, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSend(qr)}
                            disabled={isTyping}
                            className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 rounded-full text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                          >
                            <Sparkles className="w-3 h-3 shrink-0" />
                            <span>{qr}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center text-white shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-150 dark:border-slate-800 shrink-0">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={aiStatus === "offline" ? "AI Offline..." : "Ask me anything..."}
                  disabled={isTyping || aiStatus === "offline"}
                  className="w-full pl-4 pr-12 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-shadow dark:text-white font-medium"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!inputValue.trim() || isTyping || aiStatus === "offline"}
                  className="absolute right-1.5 w-9 h-9 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-sm transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              </div>
              <p className="text-[10px] text-center text-slate-400 mt-2">AI can make mistakes. Verify important info.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
