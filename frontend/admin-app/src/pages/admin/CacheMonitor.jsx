import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Zap, BarChart2, Clock, Search, AlertTriangle, CheckCircle, Trash2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const genMetrics = () => ({
  hitRate: (72 + Math.random() * 10).toFixed(1),
  missRate: (18 + Math.random() * 10).toFixed(1),
  memUsedMB: Math.floor(185 + Math.random() * 40),
  memTotalMB: 512,
  totalOps: Math.floor(8000 + Math.random() * 2000),
  evictions: Math.floor(Math.random() * 15),
  connectedClients: Math.floor(8 + Math.random() * 5),
  keyspaceHits: Math.floor(5000 + Math.random() * 2000),
  keyspaceMisses: Math.floor(1000 + Math.random() * 500),
});

const KEYS = [
  { key: "university_list", ttl: 3600, size: "12 KB", type: "string (JSON)", hits: 4821 },
  { key: "rate_limit:public:192.168.1.1", ttl: 42, size: "8 B", type: "counter", hits: 12 },
  { key: "rate_limit:student:usr_abc123", ttl: 31, size: "8 B", type: "counter", hits: 7 },
  { key: "apps:stu_def456", ttl: 298, size: "2.1 KB", type: "string (JSON)", hits: 63 },
  { key: "session:adm_xyz789", ttl: 1800, size: "256 B", type: "string (JWT)", hits: 1 },
  { key: "notif:stu_def456", ttl: 180, size: "840 B", type: "list", hits: 29 },
];

const genHitChart = () =>
  ["00:00","04:00","08:00","10:00","12:00","14:00","16:00","18:00","20:00","22:00"].map(t => ({
    t, hits: Math.floor(3000 + Math.random() * 4000), misses: Math.floor(500 + Math.random() * 1500),
  }));

const COLORS = ["#3b82f6", "#f59e0b"];

export default function CacheMonitor() {
  const [metrics, setMetrics] = useState(genMetrics());
  const [hitChart, setHitChart] = useState(genHitChart());
  const [search, setSearch] = useState("");
  const [keys, setKeys] = useState(KEYS);
  const ref = useRef(null);

  useEffect(() => {
    ref.current = setInterval(() => {
      setMetrics(genMetrics());
      setHitChart(genHitChart());
    }, 4000);
    return () => clearInterval(ref.current);
  }, []);

  const filtered = keys.filter(k => k.key.toLowerCase().includes(search.toLowerCase()));
  const hitRate = parseFloat(metrics.hitRate);
  const memPct = ((metrics.memUsedMB / metrics.memTotalMB) * 100).toFixed(1);
  const pieData = [{ name: "Hits", value: metrics.keyspaceHits }, { name: "Misses", value: metrics.keyspaceMisses }];

  const handleFlush = (key) => setKeys(prev => prev.filter(k => k.key !== key));

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Redis / Valkey Cache</h1>
          <p className="text-muted-foreground mt-1">Cache hit/miss metrics, key inspection, TTL &amp; memory management.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />Valkey 7.2 Connected
          </span>
          <button className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-border hover:bg-slate-50 transition-colors" onClick={() => { setMetrics(genMetrics()); setHitChart(genHitChart()); }}>
            <RefreshCw className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </header>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard color={hitRate >= 75 ? "emerald" : hitRate >= 60 ? "amber" : "red"} icon={<CheckCircle className="w-5 h-5" />} label="Hit Rate" value={`${metrics.hitRate}%`} />
        <KpiCard color="amber" icon={<AlertTriangle className="w-5 h-5" />} label="Miss Rate" value={`${metrics.missRate}%`} />
        <KpiCard color="blue" icon={<BarChart2 className="w-5 h-5" />} label="Memory Used" value={`${metrics.memUsedMB} MB`} sub={`of ${metrics.memTotalMB} MB`} />
        <KpiCard color="purple" icon={<Zap className="w-5 h-5" />} label="Ops/sec" value={metrics.totalOps.toLocaleString()} />
      </div>

      {/* Memory bar */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex justify-between items-center mb-2 text-sm font-medium">
          <span>Memory Usage</span>
          <span className="text-muted-foreground">{metrics.memUsedMB} MB / {metrics.memTotalMB} MB ({memPct}%)</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div animate={{ width: `${memPct}%` }} transition={{ duration: 0.6 }} className={`h-full rounded-full ${parseFloat(memPct) > 80 ? "bg-red-500" : parseFloat(memPct) > 60 ? "bg-amber-500" : "bg-emerald-500"}`} />
        </div>
        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>Evictions: {metrics.evictions}</span>
          <span>Clients: {metrics.connectedClients}</span>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-3xl p-6">
          <h2 className="text-lg font-semibold mb-4">Hits vs Misses — 24h Timeline</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hitChart} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="t" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }} />
                <Legend />
                <Bar dataKey="hits" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="misses" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Hit Ratio Breakdown</h2>
          <div className="flex-1 flex items-center justify-center">
            <PieChart width={180} height={180}>
              <Pie data={pieData} cx={90} cy={90} innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Legend />
            </PieChart>
          </div>
          <div className="text-center mt-2">
            <p className="text-3xl font-bold">{metrics.hitRate}%</p>
            <p className="text-sm text-muted-foreground">cache hit rate</p>
          </div>
        </div>
      </div>

      {/* Rate Limiter backend note */}
      <div className="glass-card rounded-2xl p-5 flex items-start gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-100 dark:border-blue-800">
        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0 text-blue-600">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <p className="font-semibold text-blue-900 dark:text-blue-200">Rate Limiter Backend: Valkey</p>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-0.5">
            The API Gateway uses <strong>Fixed Window Counter</strong> algorithm stored in Valkey.
            Keys pattern: <code className="bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 rounded font-mono text-xs">rate_limit:{"{type}"}:{"{ip_or_uid}"}</code> — 60s TTL.
            Limits: Public 10 req/min, Student 30 req/min, AI Chat 20 req/min.
          </p>
        </div>
      </div>

      {/* Key Inspector */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Search className="w-5 h-5 text-blue-500" /> Key Inspector</h2>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter keys..." className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-border bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>{["Key", "Type", "TTL", "Size", "Hits", "Action"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(k => (
                <tr key={k.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-3 font-mono text-xs max-w-[260px] truncate text-foreground">{k.key}</td>
                  <td className="px-6 py-3"><span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-mono">{k.type}</span></td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className={k.ttl < 60 ? "text-amber-600 font-semibold" : ""}>{k.ttl}s</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">{k.size}</td>
                  <td className="px-6 py-3 font-semibold">{k.hits.toLocaleString()}</td>
                  <td className="px-6 py-3">
                    <button onClick={() => handleFlush(k.key)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium transition-colors">
                      <Trash2 className="w-3.5 h-3.5" /> Flush
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No keys match your filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* TTL Strategy Reference */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border"><h2 className="text-lg font-semibold">TTL Strategy Reference</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>{["Cache Target", "Key Pattern", "TTL", "Invalidation Strategy"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                ["University List", "university_list", "1 hour", "Manual (admin update)"],
                ["Student Notifications", "notif:{student_id}", "5 min", "Event-driven (new notif)"],
                ["Rate Limit Counter", "rate_limit:{type}:{id}", "60 sec", "Automatic Expiry"],
                ["Application Status", "apps:{student_id}", "5 min", "Event-driven (status change)"],
                ["Session Token", "session:{user_id}", "30 min", "Explicit (logout)"],
              ].map(([t, k, ttl, strat]) => (
                <tr key={t} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4 font-semibold">{t}</td>
                  <td className="px-6 py-4 font-mono text-xs text-blue-600 dark:text-blue-400">{k}</td>
                  <td className="px-6 py-4 font-medium">{ttl}</td>
                  <td className="px-6 py-4 text-muted-foreground">{strat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, icon, color, sub }) {
  const colors = { emerald: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600", amber: "bg-amber-50 dark:bg-amber-900/20 text-amber-600", blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600", purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600", red: "bg-red-50 dark:bg-red-900/20 text-red-600" };
  return (
    <motion.div whileHover={{ y: -3 }} className="glass-card p-5 rounded-2xl">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-sm text-muted-foreground font-medium">{label}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </motion.div>
  );
}
