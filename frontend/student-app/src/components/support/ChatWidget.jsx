import { MessageCircle, Clock, CheckCircle2, User, Send, Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { agentApi } from "../../api/agentApi";
import { useAuth } from "../../context/AuthContext";

export default function ChatWidget() {
  const { user, isAuthenticated } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState("checking"); // online, degraded, offline, checking
  const [modelInfo, setModelInfo] = useState("");
  const messagesEndRef = useRef(null);

  const checkHealth = async () => {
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
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  // Clear chat logs and close chat if user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      setMessages([]);
      setIsChatOpen(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isChatOpen && messages.length === 0) {
      const studentName = user?.first_name ? `, ${user.first_name}` : "";
      setMessages([
        {
          id: 1,
          sender: "agent",
          agentName: "Aira AI Assistant",
          text: aiStatus === "offline" 
            ? "The agent service is currently unreachable. Please check if the backend is running."
            : aiStatus === "degraded"
              ? `Hi${studentName}! I'm Aira. Ollama is currently offline, so I'm running in basic mode. I can still help with study options, visas, and documents for Russia!`
              : `Hi${studentName}! I’m Aira, your Urpave Abroad AI assistant. I can help you with study options in Russia, required documents, visa steps, payments, and application tracking. How can I help you today?`,
          quick_replies: aiStatus !== "offline" ? ["Study Options", "Required Documents", "Visa Steps", "Payments"] : []
        }
      ]);
    }
  }, [isChatOpen, aiStatus, messages.length, user, isAuthenticated]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text) => {
    const messageText = typeof text === 'string' ? text : inputValue;
    if (!messageText.trim() || isTyping || aiStatus === 'offline') return;

    const userMsg = messageText.trim();
    if (typeof text !== 'string') {
      setInputValue("");
    }
    
    setMessages(prev => [...prev, { id: Date.now(), sender: "user", text: userMsg }]);
    setIsTyping(true);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text }));
      const userId = user?.id || "anonymous";
      const data = await agentApi.chat(userId, userMsg, history);
      
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: "agent",
        agentName: "Aira",
        text: data.reply,
        quick_replies: data.quick_replies
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: "agent",
        text: "Agent service is unreachable. Please make sure the service is running on port 8010."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const statusConfig = {
    online: {
      color: "bg-emerald-500",
      text: `Online • ${modelInfo || 'Qwen2.5'}`,
      subtext: "Instant AI responses",
      bg: "bg-emerald-50 text-emerald-700",
      icon: <CheckCircle2 size={18} className="text-emerald-500" />
    },
    degraded: {
      color: "bg-amber-500",
      text: "Fallback Mode",
      subtext: "Ollama offline • Basic replies",
      bg: "bg-amber-50 text-amber-700",
      icon: <ShieldAlert size={18} className="text-amber-500" />
    },
    offline: {
      color: "bg-red-500",
      text: "Offline",
      subtext: "Agent Service unreachable",
      bg: "bg-red-50 text-red-700",
      icon: <ShieldAlert size={18} className="text-red-500" />
    },
    checking: {
      color: "bg-slate-400",
      text: "Checking...",
      subtext: "Connecting to AI",
      bg: "bg-slate-50 text-slate-500",
      icon: <RefreshCw size={18} className="animate-spin text-slate-400" />
    }
  };

  const currentStatus = statusConfig[aiStatus] || statusConfig.checking;

  return (
    <>
      <motion.div
        whileHover={{ y: -5 }}
        className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm border ${aiStatus === 'degraded' ? 'border-amber-200' : 'border-slate-200'} p-6 flex flex-col h-full relative overflow-hidden group`}
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-500 dark:text-white">
          <MessageCircle size={120} />
        </div>

        <div className="flex items-start justify-between mb-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className={`w-16 h-16 ${aiStatus === 'degraded' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'} rounded-2xl flex items-center justify-center`}>
                <User size={32} />
              </div>
              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-white dark:border-slate-900 ${currentStatus.color}`}></div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                Aira AI Assistant
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${currentStatus.bg}`}>
                  {currentStatus.text}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-8 relative z-10 flex-grow">
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
            {currentStatus.icon}
            <span className="text-sm font-medium">{currentStatus.subtext}</span>
          </div>
        </div>

        <div className="relative z-10 mt-auto">
          <button
            onClick={() => setIsChatOpen(true)}
            disabled={aiStatus === 'offline'}
            className={`w-full py-4 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              aiStatus === "offline"
                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                : aiStatus === "degraded"
                  ? "bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-500/20"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30"
            }`}
          >
            <MessageCircle size={20} />
            {aiStatus === "offline" ? "Agent Offline" : aiStatus === "degraded" ? "Start Basic Chat" : "Start AI Chat"}
          </button>
        </div>
      </motion.div>

      {/* Chat Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[650px] border border-slate-200 dark:border-slate-800"
            >
              <div className={`${aiStatus === 'degraded' ? 'bg-amber-600' : 'bg-blue-600'} p-5 flex items-center justify-between text-white`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <User size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold">Aira AI</h4>
                    <p className="text-[10px] text-white/80 flex items-center gap-1 font-bold uppercase tracking-wider">
                      <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.color}`}></span>
                      {currentStatus.text}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="w-8 h-8 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors font-bold">✕</button>
              </div>
              
              <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-6 overflow-y-auto space-y-4">
                {messages.map((msg) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={msg.id}
                    className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                  >
                    {msg.sender === "agent" && (
                      <div className={`w-8 h-8 ${aiStatus === 'degraded' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'} rounded-lg flex items-center justify-center shrink-0 mt-1`}>
                        <User size={16} />
                      </div>
                    )}
                    <div className="space-y-2 max-w-[85%]">
                      <div className={`p-4 rounded-2xl shadow-sm ${
                        msg.sender === "user" 
                          ? "bg-blue-600 text-white rounded-tr-sm" 
                          : "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-sm text-slate-700 dark:text-slate-200"
                      }`}>
                        <p className="text-sm whitespace-pre-wrap font-medium">{msg.text}</p>
                      </div>
                      
                      {msg.quick_replies && msg.quick_replies.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {msg.quick_replies.map((qr, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSend(qr)}
                              disabled={isTyping}
                              className={`px-4 py-2 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 ${aiStatus === 'degraded' ? 'text-amber-600' : 'text-blue-600'} text-xs font-bold rounded-xl transition-all border border-slate-200 shadow-sm`}
                            >
                              {qr}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <div className="flex gap-3">
                    <div className={`w-8 h-8 ${aiStatus === 'degraded' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'} rounded-lg flex items-center justify-center shrink-0`}>
                      <User size={16} />
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-sm shadow-sm border border-slate-100 flex items-center gap-1.5">
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className={`w-1.5 h-1.5 ${aiStatus === 'degraded' ? 'bg-amber-400' : 'bg-blue-400'} rounded-full`} />
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className={`w-1.5 h-1.5 ${aiStatus === 'degraded' ? 'bg-amber-400' : 'bg-blue-400'} rounded-full`} />
                      <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className={`w-1.5 h-1.5 ${aiStatus === 'degraded' ? 'bg-amber-400' : 'bg-blue-400'} rounded-full`} />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 border-t border-slate-100">
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your message..." 
                    className="flex-1 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white font-medium"
                    disabled={isTyping || aiStatus === 'offline'}
                  />
                  <button 
                    onClick={() => handleSend()}
                    disabled={!inputValue.trim() || isTyping || aiStatus === 'offline'}
                    className={`${aiStatus === 'degraded' ? 'bg-amber-600' : 'bg-blue-600'} text-white p-4 rounded-2xl hover:opacity-90 transition-all disabled:opacity-50`}
                  >
                    {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
