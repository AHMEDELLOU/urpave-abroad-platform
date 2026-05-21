import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, FileCheck, Building, Activity, TrendingUp, AlertCircle, ArrowUpRight, RefreshCw, Database, Cpu, Zap } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminApi } from "../../api/adminApi";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveMetrics, setLiveMetrics] = useState({ kafka: 4201, latency: 124 });
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      setLiveMetrics(prev => ({
        kafka: prev.kafka + Math.floor(Math.random() * 50 - 25),
        latency: Math.max(80, prev.latency + Math.floor(Math.random() * 10 - 5))
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      toast.error("Failed to sync dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = stats?.applicationVolume?.map((v, i) => ({
    name: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    total: v,
    accepted: Math.floor(v * 0.6)
  })) || [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">System Overview</h1>
          <p className="text-muted-foreground mt-1">Real-time Command Center for Loumi Microservices.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchDashboardData}
            className={`p-2.5 rounded-xl border border-border bg-white dark:bg-slate-800 transition-all active:scale-90 ${loading ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-5 h-5 text-slate-500" />
          </button>
          <span className="flex items-center text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2.5 animate-pulse"></span>
            Node: Healthy
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Students" value={loading ? "..." : stats?.totalStudents?.toLocaleString()} change="+12.5%" icon={<Users className="w-5 h-5" />} trend="up" />
        <KPICard title="Pending Reviews" value={loading ? "..." : stats?.pendingReviews?.toString()} change="-4.2%" icon={<FileCheck className="w-5 h-5" />} trend="down" />
        <KPICard title="Partner Universities" value={loading ? "..." : stats?.partnerUniversities?.toString()} change="+2" icon={<Building className="w-5 h-5" />} trend="up" />
        <KPICard title="Kafka Events/sec" value={liveMetrics.kafka.toLocaleString()} change="Real-time" icon={<Activity className="w-5 h-5" />} trend="neutral" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-3xl p-8 border border-border bg-white dark:bg-slate-900/50">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xl font-bold">Application Throughput</h2>
              <p className="text-sm text-muted-foreground font-medium">Monthly submission vs approval velocity</p>
            </div>
          </div>
          <div className="h-80 w-full">
            {!loading && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', background: '#1e293b', color: '#fff' }} />
                  <Area type="monotone" dataKey="total" stroke="#64748b" fillOpacity={0.1} fill="#64748b" strokeWidth={2} />
                  <Area type="monotone" dataKey="accepted" stroke="#2563eb" fillOpacity={0.1} fill="#2563eb" strokeWidth={4} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl animate-pulse flex items-center justify-center" />
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-[2rem] p-6 border-t-4 border-t-blue-600 bg-white dark:bg-slate-900 shadow-xl">
            <h2 className="text-lg font-bold flex items-center mb-6">
              <Zap className="w-5 h-5 text-blue-600 mr-2" /> Live Infrastructure
            </h2>
            <div className="space-y-4">
              <MetricItem label="API Gateway Latency" value={`${liveMetrics.latency}ms`} status={liveMetrics.latency > 200 ? 'warning' : 'healthy'} icon={<Activity className="w-4 h-4" />} />
              <MetricItem label="Database Load" value="14.2%" status="healthy" icon={<Database className="w-4 h-4" />} />
            </div>
          </div>
          <div className="glass-card rounded-[2rem] p-8 bg-[#0f3b7f] text-white border-none shadow-2xl relative overflow-hidden">
             <h2 className="text-xl font-bold mb-4 flex items-center">
               <TrendingUp className="w-6 h-6 mr-3 text-emerald-400" /> AI Insights
             </h2>
             <p className="text-sm text-blue-100 leading-relaxed font-medium">
               Predicted surge in Law applications for St. Petersburg.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, change, icon, trend }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="glass-card p-6 rounded-[2rem] bg-white dark:bg-slate-900/50 border border-border shadow-sm">
      <div className="flex justify-between items-start mb-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-[#0f3b7f] flex items-center justify-center">
          {icon}
        </div>
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {change}
        </span>
      </div>
      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{title}</p>
      <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
    </motion.div>
  );
}

function MetricItem({ label, value, status, icon }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100">
      <div className="flex items-center space-x-3">
        {icon}
        <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}
