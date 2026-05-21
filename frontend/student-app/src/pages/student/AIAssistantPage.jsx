import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Paperclip, 
  Image as ImageIcon, 
  MoreVertical,
  ChevronRight,
  MessageCircle,
  Clock,
  ThumbsUp,
  Loader2,
  X
} from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { agentApi } from "../../api/agentApi";

const initialMessages = [
  { id: 1, role: "assistant", text: "Hello! I'm your Urpave AI Assistant. I can help you with university selection, document requirements, or visa information. What can I help you with today?", time: "10:00 AM" },
];

const suggestions = [
  "What are the visa requirements for Russia?",
  "Recommend me a medical university in Moscow.",
  "What documents do I need for registration?",
  "Explain the tuition payment process."
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSend = async (text) => {
    const messageText = typeof text === 'string' ? text : input;
    if (!messageText.trim() || isTyping) return;

    const user = JSON.parse(localStorage.getItem("urpave_user") || "{}");
    const userId = user.id || user.user_id || "demo-student";
    const userMsg = {
      id: Date.now(),
      role: "user",
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const result = await agentApi.chat(userId, messageText, messages);
      const aiMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: result.reply || "I received your message, but I could not generate a full answer.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("AI Assistant error:", error);
      toast.error("AI Assistant service is not reachable.");
      const aiMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: "The AI service is currently unavailable. Please check that the Agent Service is running on port 8010.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    toast.info(`Uploading ${file.name}...`);
    
    // Simulate upload
    await new Promise(r => setTimeout(r, 2000));
    
    setIsUploading(false);
    toast.success("File attached successfully!");
    
    const userMsg = { 
      id: Date.now(), 
      role: "user", 
      text: `[Attached File: ${file.name}]`, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    setMessages(prev => [...prev, userMsg]);
    
    setIsTyping(true);
    setTimeout(() => {
      const aiMsg = { 
        id: Date.now() + 1, 
        role: "assistant", 
        text: `I've received your document "${file.name}". I'll analyze it for compliance with Russian admission standards. This usually takes a few seconds.`, 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="h-[calc(100vh-180px)] flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center">
            AI Assistant <Sparkles className="w-6 h-6 ml-2 text-orange-400" />
          </h1>
          <p className="text-muted-foreground mt-1">Intelligent support for your study abroad journey.</p>
        </div>
        <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-full border border-emerald-100 dark:border-emerald-800">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">AI Engine Online</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col glass-card rounded-[2.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            <AnimatePresence mode="popLayout">
              {messages.map((msg) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-end space-x-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                      msg.role === 'assistant' ? 'bg-[#0f3b7f] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                    }`}>
                      {msg.role === 'assistant' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
                    </div>
                    <div className={`p-4 rounded-[2rem] shadow-sm relative ${
                      msg.role === 'assistant' 
                        ? 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-100 dark:border-slate-700/50' 
                        : 'bg-[#0f3b7f] text-white rounded-br-none shadow-blue-500/10'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <span className={`text-[9px] mt-2 block opacity-50 font-medium ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-[2rem] rounded-bl-none flex space-x-1.5 ml-13">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-6 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestions.map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSend(s)}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-medium hover:bg-blue-50 hover:text-blue-600 transition-all active:scale-95"
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Ask me anything..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                className="w-full pl-6 pr-16 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-[2rem] text-sm outline-none focus:ring-4 focus:ring-blue-500/10 shadow-sm transition-all"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileUpload} 
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors disabled:opacity-50"
                >
                  {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                </button>
                <button 
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isTyping}
                  className="p-2.5 bg-[#0f3b7f] text-white rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:w-80 flex flex-col gap-6 shrink-0">
          <div className="glass-card rounded-[2rem] p-6 bg-gradient-to-br from-[#0f3b7f] to-indigo-800 text-white border-none shadow-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <MessageCircle className="w-5 h-5 mr-2 text-blue-300" />
              Chat Topics
            </h3>
            <div className="space-y-2">
              <TopicItem label="Visa Guidance" active />
              <TopicItem label="University Matching" />
              <TopicItem label="Document Review" />
              <TopicItem label="Russian Culture" />
            </div>
          </div>

          <div className="glass-card rounded-[2rem] p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex-1 overflow-y-auto">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-slate-400" />
              Recent Chats
            </h3>
            <div className="space-y-4">
              <HistoryItem title="Visa Requirements" date="Yesterday" />
              <HistoryItem title="Medicine Programs" date="2 days ago" />
              <HistoryItem title="How to pay fee" date="Oct 12" />
            </div>
          </div>
          
          <div className="p-6 rounded-[2rem] bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 text-center">
            <ThumbsUp className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <p className="text-xs font-bold text-orange-800 dark:text-orange-300">Rate this interaction</p>
            <p className="text-[10px] text-orange-700/70 dark:text-orange-400 mt-1">Your feedback helps improve our AI engine.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function TopicItem({ label, active }) {
  return (
    <button className={`w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-between group ${
      active ? 'bg-white/20 text-white' : 'text-blue-100/60 hover:bg-white/10'
    }`}>
      {label}
      <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${active ? 'opacity-100' : 'opacity-0'}`} />
    </button>
  );
}

function HistoryItem({ title, date }) {
  return (
    <div className="p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-100">
      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{title}</h4>
      <p className="text-[10px] text-slate-400 mt-0.5">{date}</p>
    </div>
  );
}
