import { motion } from "framer-motion";
import { 
  LifeBuoy, 
  HelpCircle, 
  CreditCard, 
  FileText, 
  Plane,
  AlertTriangle,
  ChevronRight
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import ChatWidget from "../components/support/ChatWidget";
import SupportContactCard from "../components/support/SupportContactCard";
import SupportHours from "../components/support/SupportHours";

const faqs = [
  {
    icon: <FileText size={20} className="text-blue-500" />,
    title: "How do I apply?",
    description: "Step-by-step guide to submitting your university application.",
  },
  {
    icon: <HelpCircle size={20} className="text-orange-500" />,
    title: "What documents are required?",
    description: "Full list of documents needed for international admission.",
  },
  {
    icon: <Clock size={20} className="text-emerald-500" />,
    title: "How long does admission take?",
    description: "Average processing times for different universities.",
  },
  {
    icon: <CreditCard size={20} className="text-purple-500" />,
    title: "How do I pay tuition?",
    description: "Available payment methods and installment options.",
  },
];

const urgentTopics = [
  { id: 'visa', label: 'Visa Problems', icon: <Plane size={18} /> },
  { id: 'payment', label: 'Payment Issues', icon: <CreditCard size={18} /> },
  { id: 'deadline', label: 'Application Deadlines', icon: <AlertTriangle size={18} /> },
  { id: 'docs', label: 'Missing Documents', icon: <FileText size={18} /> },
];

// Helper to use Clock icon since we didn't import it in faqs initially
function Clock(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export default function SupportPage() {
  const [supportStatus, setSupportStatus] = useState("available");
  const navigate = useNavigate();

  const urgentActions = {
    visa: () => navigate("/status"),
    payment: () => navigate("/payments"),
    deadline: () => navigate("/checklist"),
    docs: () => navigate("/documents"),
  };

  useEffect(() => {
    const checkStatus = () => {
      try {
        const moscowTime = new Date(
          new Date().toLocaleString("en-US", { timeZone: "Europe/Moscow" })
        );
        const day = moscowTime.getDay();
        const hour = moscowTime.getHours();

        let status = "offline";
        if (day >= 1 && day <= 5) {
          if (hour >= 9 && hour < 18) status = "available";
        } else if (day === 6) {
          if (hour >= 10 && hour < 14) status = "available";
        }
        
        // Randomize busy status occasionally if available
        if (status === "available" && Math.random() > 0.7) {
          status = "busy";
        }
        
        setSupportStatus(status);
      } catch (e) {
        setSupportStatus("available"); // fallback
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f3b7f] to-blue-800 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <LifeBuoy size={200} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-extrabold mb-4">Support Center</h1>
          <p className="text-blue-100 text-lg">
            How can we help you today? Choose from our fast live chat or call us directly. Our admissions experts are ready to assist you.
          </p>
        </div>
      </div>

      {/* Main Support Options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChatWidget status={supportStatus} />
        <SupportContactCard />
      </div>

      {/* Two columns: Urgent Help / Hours AND FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Urgent + Hours) */}
        <div className="space-y-8 lg:col-span-1">
          {/* Need Urgent Help */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-orange-50 rounded-2xl p-6 sm:p-8 border border-orange-100"
          >
            <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center gap-2">
              <AlertTriangle size={20} />
              Need Urgent Help?
            </h3>
            <div className="space-y-3">
              {urgentTopics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={urgentActions[topic.id]}
                  className="w-full bg-white hover:bg-orange-100/50 text-slate-700 hover:text-orange-700 flex items-center justify-between p-3 rounded-xl transition-colors border border-transparent hover:border-orange-200 text-sm font-medium shadow-sm active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-orange-500">{topic.icon}</span>
                    {topic.label}
                  </div>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>
              ))}
            </div>
          </motion.div>

          <SupportHours />
        </div>

        {/* Right Column (FAQs) */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Quick Help Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {faq.icon}
                </div>
                <h3 className="font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                  {faq.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {faq.description}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 bg-slate-50 rounded-2xl p-8 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Can't find what you're looking for?</h3>
              <p className="text-slate-500 mt-1">Browse our complete knowledge base.</p>
            </div>
            <button
              onClick={() => toast.info("Help Center coming soon! Contact us via the chat below.")}
              className="px-6 py-3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl transition-colors whitespace-nowrap"
            >
              Visit Help Center
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
