import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Compass, 
  Map, 
  Home, 
  Phone, 
  ShieldCheck, 
  Users, 
  Globe,
  ArrowRight,
  BookOpen,
  Wifi,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";

const guides = [
  { 
    title: "Arrival at Airport", 
    icon: <Globe />, 
    desc: "Step-by-step guide on what to do when you land. Includes SIM card and currency exchange tips.",
    duration: "15 min read"
  },
  { 
    title: "Hostel Check-in", 
    icon: <Home />, 
    desc: "How to register at the university dormitory and what documents to bring for housing.",
    duration: "10 min read"
  },
  { 
    title: "City Navigation", 
    icon: <Map />, 
    desc: "Using the Metro, public transport apps, and safe ways to travel around the city.",
    duration: "12 min read"
  },
  { 
    title: "Safety & Emergency", 
    icon: <ShieldCheck />, 
    desc: "Local laws, emergency numbers, and how to contact the Urpave support team in Russia.",
    duration: "8 min read"
  }
];

export default function OnboardingPage() {
  const [checklist, setChecklist] = useState([
    { id: 1, title: "Pre-departure webinar", done: true },
    { id: 2, title: "Pick up SIM card", done: false },
    { id: 3, title: "Register with Police", done: false },
    { id: 4, title: "Open local bank account", done: false },
    { id: 5, title: "Health insurance activation", done: false },
    { id: 6, title: "Hostel registration", done: false },
  ]);

  const toggleCheck = (id) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, done: !item.done } : item
    ));
    const item = checklist.find(i => i.id === id);
    if (!item.done) {
      toast.success(`Completed: ${item.title}`);
    }
  };

  const handleStartReading = (title) => {
    toast.info(`Opening guide: ${title}`, {
      description: "Our comprehensive guide will help you navigate your first days in Russia."
    });
  };

  return (
    <div className="space-y-10 pb-10">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-700 to-[#0f3b7f] p-10 md:p-16 text-white shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-10">
          <Compass className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest mb-6"
          >
            <Compass className="w-4 h-4 text-orange-400" />
            <span>Preparation Guide</span>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
            Welcome to <span className="text-orange-400">Russia</span>
          </h1>
          <p className="text-blue-100/80 text-lg md:text-xl">
            We've prepared everything you need for a smooth transition. Follow our onboarding guides to feel at home from day one.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {guides.map((guide, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="group glass-card p-8 rounded-[2.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:shadow-2xl transition-all"
          >
            <div className="flex items-start space-x-6">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-3xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:rotate-12">
                {guide.icon}
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{guide.title}</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{guide.duration}</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {guide.desc}
                </p>
                <button 
                  onClick={() => handleStartReading(guide.title)}
                  className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-sm hover:translate-x-2 transition-transform"
                >
                  <span>Start Reading</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Arrival Checklist */}
      <div className="glass-card rounded-[2.5rem] p-10 bg-slate-50 dark:bg-slate-800/20 border-none">
        <h2 className="text-2xl font-bold mb-8">Arrival Checklist</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {checklist.map(item => (
            <div 
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className={`flex items-center space-x-3 p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border cursor-pointer transition-all active:scale-95 ${
                item.done ? 'border-emerald-100 dark:border-emerald-900/30' : 'border-slate-100 dark:border-slate-800 hover:border-blue-200'
              }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                item.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-700'
              }`}>
                {item.done && <CheckCircle2 className="w-4 h-4" />}
              </div>
              <span className={`text-sm font-semibold transition-colors ${
                item.done ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'
              }`}>
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
