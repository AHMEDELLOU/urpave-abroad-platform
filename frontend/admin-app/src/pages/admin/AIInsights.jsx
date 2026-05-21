import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bot, 
  TrendingUp, 
  Zap, 
  Target, 
  Brain, 
  ArrowUpRight, 
  RefreshCw, 
  AlertCircle,
  BarChart3,
  Lightbulb,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";

export default function AIInsights() {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState([
    { id: 1, title: "Market Expansion Opportunity", desc: "Predicted 15% increase in STEM applications from Cairo-based leads.", confidence: "94%", impact: "High" },
    { id: 2, title: "Document Processing Bottleneck", desc: "Verification latency is impacting conversion by 4.2%. Recommend auto-OCR.", confidence: "88%", impact: "Medium" },
    { id: 3, title: "Scholarship Optimization", desc: "Redistributing merit-based aid towards Medical students could boost enrollment by 8%.", confidence: "91%", impact: "High" },
  ]);

  const handleRecalculate = () => {
    setLoading(true);
    toast.promise(new Promise(resolve => setTimeout(resolve, 2000)), {
      loading: 'Running ML models on student datasets...',
      success: 'AI Insights recalculated and synced!',
      error: 'Calculation failed.'
    });
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Insights & Predictive Analytics</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Machine learning powered strategies for agency growth.</p>
        </div>
        <button 
          onClick={handleRecalculate}
          disabled={loading}
          className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          <span>Recalculate Models</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <StatsCard title="Confidence Avg" value="91.2%" icon={<Brain className="text-blue-500" />} />
         <StatsCard title="Growth Forecast" value="+24%" icon={<TrendingUp className="text-emerald-500" />} />
         <StatsCard title="Anomalies Detected" value="02" icon={<AlertCircle className="text-amber-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center"><Zap className="w-5 h-5 mr-2 text-amber-500" /> Critical Strategies</h3>
            <div className="space-y-4">
               {insights.map((insight) => (
                 <motion.div 
                   key={insight.id}
                   whileHover={{ x: 5 }}
                   className="glass-card p-6 rounded-3xl border border-border bg-white dark:bg-slate-900/50 group cursor-pointer"
                 >
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Lightbulb className="w-4 h-4" /></div>
                          <h4 className="font-bold text-sm text-foreground">{insight.title}</h4>
                       </div>
                       <span className={`px-2 py-1 rounded-full text-[9px] font-bold border uppercase tracking-widest ${insight.impact === 'High' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                         {insight.impact} Impact
                       </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium mb-4">{insight.desc}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                       <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence</span>
                          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                             <div className="h-full bg-[#0f3b7f]" style={{ width: insight.confidence }}></div>
                          </div>
                          <span className="text-[10px] font-bold text-[#0f3b7f]">{insight.confidence}</span>
                       </div>
                       <button className="text-[10px] font-bold text-[#0f3b7f] uppercase tracking-widest flex items-center hover:underline">
                         Apply Strategy <ArrowUpRight className="w-3 h-3 ml-1" />
                       </button>
                    </div>
                 </motion.div>
               ))}
            </div>
         </div>

         <div className="glass-card p-8 rounded-[2.5rem] bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <Target className="w-32 h-32" />
            </div>
            <h3 className="text-xl font-bold mb-8 relative z-10">Target Optimization</h3>
            <div className="space-y-6 relative z-10">
               <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
                     <span>Russia Admissions</span>
                     <span>82%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-blue-500 w-[82%]"></div>
                  </div>
               </div>
               <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
                     <span>Document Processing</span>
                     <span>45%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                     <div className="h-full bg-amber-500 w-[45%]"></div>
                  </div>
               </div>
               <p className="text-xs text-slate-400 leading-relaxed pt-4 border-t border-white/10">
                 Our neural network suggests prioritizing the Document Processing service as it currently creates a bottleneck for the Russia Admissions pipeline.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon }) {
  return (
    <div className="glass-card p-6 rounded-[2rem] border border-border bg-white dark:bg-slate-900/50 shadow-sm transition-all hover:shadow-md">
       <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-border">{icon}</div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</span>
       </div>
       <h3 className="text-2xl font-bold text-foreground">{value}</h3>
    </div>
  );
}
