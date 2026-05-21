import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  Database, 
  Server, 
  Cpu, 
  Terminal, 
  ShieldCheck, 
  RefreshCw, 
  Zap, 
  Search,
  CheckCircle,
  AlertTriangle,
  Play
} from "lucide-react";
import { toast } from "sonner";

export default function SystemMonitoring() {
  const [diagnosing, setDiagnosing] = useState(false);
  const [logs, setLogs] = useState([
    { id: 1, type: "INFO", service: "AuthService", msg: "JWT Validation success for node: 442", time: "11:58:22" },
    { id: 2, type: "WARN", service: "PaymentService", msg: "Binance API latency exceeds 500ms", time: "11:58:15" },
    { id: 3, type: "INFO", service: "StudentService", msg: "Profile sync complete for user: AhmedY", time: "11:58:02" },
    { id: 4, type: "ERROR", service: "Gateway", msg: "Rate limit triggered for IP: 192.168.1.45", time: "11:57:45" },
  ]);

  const runDiagnostics = () => {
    setDiagnosing(true);
    toast.promise(new Promise(resolve => setTimeout(resolve, 3000)), {
      loading: 'Executing cluster diagnostics (Node 01)...',
      success: 'Full system check complete. All services healthy!',
      error: 'Diagnostic failed to reach Gateway node.'
    });
    setTimeout(() => {
      setDiagnosing(false);
      const newLog = { id: Date.now(), type: "INFO", service: "System", msg: "Full diagnostics complete. Health score: 100%", time: new Date().toLocaleTimeString().split(' ')[0] };
      setLogs([newLog, ...logs]);
    }, 3000);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">System Infrastructure & Health</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Live monitoring of Loumi microservices and cluster performance.</p>
        </div>
        <button 
          onClick={runDiagnostics}
          disabled={diagnosing}
          className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
        >
          {diagnosing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
          <span>Run Diagnostics</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <MetricCard label="Cluster CPU" value="28.4%" icon={<Cpu />} status="healthy" />
         <MetricCard label="Memory Load" value="4.2 GB" icon={<Activity />} status="healthy" />
         <MetricCard label="Redis Cache" value="99.9%" icon={<Zap />} status="healthy" />
         <MetricCard label="Storage" value="1.2 TB" icon={<Database />} status="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 glass-card rounded-[2.5rem] bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
               <div className="flex items-center space-x-3">
                  <Terminal className="w-5 h-5 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Global Microservices Log Stream</span>
               </div>
               <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Live Feed</span>
               </div>
            </div>
            <div className="p-6 h-[400px] overflow-y-auto font-mono text-[11px] space-y-3 scrollbar-hide">
               {logs.map((log) => (
                 <div key={log.id} className="flex items-start space-x-4 group border-b border-white/5 pb-2 last:border-none">
                    <span className="text-slate-600 whitespace-nowrap">[{log.time}]</span>
                    <span className={`font-bold whitespace-nowrap min-w-[60px] ${log.type === 'ERROR' ? 'text-red-500' : log.type === 'WARN' ? 'text-amber-500' : 'text-emerald-500'}`}>
                       {log.type}
                    </span>
                    <span className="text-blue-400 font-bold whitespace-nowrap">{log.service}:</span>
                    <span className="text-slate-300">{log.msg}</span>
                 </div>
               ))}
            </div>
         </div>

         <div className="space-y-6">
            <div className="glass-card p-8 rounded-[2.5rem] bg-[#0f3b7f] text-white border-none shadow-xl relative overflow-hidden group">
               <ShieldCheck className="w-24 h-24 absolute -bottom-6 -right-6 opacity-10 group-hover:rotate-12 transition-transform" />
               <h3 className="text-lg font-bold mb-6">Security Node 01</h3>
               <ul className="space-y-4">
                  <SecurityItem label="mTLS Protocol" status="ACTIVE" />
                  <SecurityItem label="JWT Rotation" status="OK" />
                  <SecurityItem label="Intrusion Shield" status="ACTIVE" />
                  <SecurityItem label="DB Encryption" status="AES-256" />
               </ul>
            </div>
         </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, status }) {
  return (
    <div className="glass-card p-6 rounded-[2rem] border border-border bg-white dark:bg-slate-900/50 shadow-sm">
       <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-border text-slate-600 dark:text-slate-400">{icon}</div>
          <div className={`w-2 h-2 rounded-full ${status === 'healthy' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`} />
       </div>
       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
       <h3 className="text-2xl font-bold text-foreground">{value}</h3>
    </div>
  );
}

function SecurityItem({ label, status }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-none">
       <span className="text-xs text-blue-100 font-medium">{label}</span>
       <span className="text-[10px] font-bold px-2 py-1 bg-white/10 rounded-lg">{status}</span>
    </div>
  );
}
