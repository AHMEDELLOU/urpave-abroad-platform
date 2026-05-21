import { motion } from "framer-motion";
import { 
  BookOpen, 
  Stethoscope, 
  Cpu, 
  Briefcase, 
  PlaneTakeoff, 
  Languages, 
  Search,
  Filter,
  ArrowRight,
  Globe,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const options = [
  { 
    title: "Medicine (MBBS)", 
    icon: <Stethoscope />, 
    color: "bg-red-50 text-red-600",
    desc: "Join top-ranked medical academies. 6-year programs with clinical practice in world-class hospitals.",
    salary: "$60k - $120k avg",
    popularity: "High"
  },
  { 
    title: "Aviation & Engineering", 
    icon: <PlaneTakeoff />, 
    color: "bg-blue-50 text-blue-600",
    desc: "State-of-the-art flight simulators and aerospace labs. Recognized by EASA and international boards.",
    salary: "$80k+ potential",
    popularity: "Rising"
  },
  { 
    title: "Computer Science & AI", 
    icon: <Cpu />, 
    color: "bg-emerald-50 text-emerald-600",
    desc: "Focus on Cybersecurity, Data Science, and Machine Learning. High demand in global tech markets.",
    salary: "$70k - $150k avg",
    popularity: "Very High"
  },
  { 
    title: "Business & Management", 
    icon: <Briefcase />, 
    color: "bg-amber-50 text-amber-600",
    desc: "International MBA and BBA programs. Focus on global markets, supply chain, and entrepreneurship.",
    salary: "$50k - $110k avg",
    popularity: "Stable"
  },
  { 
    title: "International Relations", 
    icon: <Globe />, 
    color: "bg-indigo-50 text-indigo-600",
    desc: "Study diplomacy, politics, and international law in cultural hubs. Perfect for future diplomats.",
    salary: "$40k - $90k avg",
    popularity: "Niche"
  },
  { 
    title: "Language & Prep", 
    icon: <Languages />, 
    color: "bg-purple-50 text-purple-600",
    desc: "Intensive 1-year Russian or English preparation. Guaranteed admission to main course upon completion.",
    salary: "N/A",
    popularity: "High"
  }
];

export default function StudyOptionsPage() {
  const navigate = useNavigate();
  return (
    <div className="space-y-10 pb-10">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0f3b7f] p-10 md:p-16 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[80px] rounded-full"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
            Academic <span className="text-orange-400">Pathways</span>
          </h1>
          <p className="text-blue-100/80 text-lg md:text-xl">
            Choose from a diverse range of programs. Our AI-driven match system helps you find the best fit for your career goals.
          </p>
          
          <div className="mt-8 flex flex-wrap gap-4">
            <button 
              onClick={() => navigate("/universities")}
              className="px-6 py-3 bg-white text-[#0f3b7f] rounded-2xl font-bold shadow-lg hover:bg-blue-50 transition-all flex items-center space-x-2 active:scale-[0.98]"
            >
              <Search className="w-4 h-4" />
              <span>Search Programs</span>
            </button>
            <button 
              onClick={() => navigate("/ai-assistant")}
              className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center space-x-2 active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-orange-300" />
              <span>AI Recommendation</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {options.map((opt, idx) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            key={idx} 
            onClick={() => navigate("/universities", { state: { filter: opt.title } })}
            className="group glass-card p-8 rounded-[2rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:shadow-xl hover:shadow-blue-500/5 transition-all cursor-pointer active:scale-[0.99]"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm transition-transform group-hover:scale-110 duration-500 ${opt.color}`}>
              {opt.icon}
            </div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{opt.title}</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${
                opt.popularity === 'Very High' ? 'bg-red-100 text-red-600' : 
                opt.popularity === 'High' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
              }`}>
                {opt.popularity}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              {opt.desc}
            </p>
            <div className="flex items-center justify-between pt-6 border-t border-slate-50 dark:border-slate-800">
              <div className="text-xs">
                <span className="text-slate-400">Avg Salary:</span>
                <p className="font-bold text-slate-700 dark:text-slate-200">{opt.salary}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
