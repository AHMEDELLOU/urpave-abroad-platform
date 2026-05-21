import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Shield, Activity, BarChart2, AlertTriangle, CheckCircle, XCircle, Zap, Globe, Lock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";

const SERVICES = [
  { name: "API Gateway", host: "localhost:8001", status: "healthy", uptime: "99.98%", latency: "4ms", requests: 18240 },
  { name: "Auth Service", host: "localhost:8002", status: "healthy", uptime: "99.95%", latency: "12ms", requests: 9120 },
  { name: "Application Service", host: "localhost:8003", status: "healthy", uptime: "99.91%", latency: "22ms", requests: 4560 },
  { name: "Document Service", host: "localhost:8004", status: "degraded", uptime: "97.20%", latency: "180ms", requests: 1120 },
  { name: "AI Agent Service", host: "localhost:8005", status: "healthy", uptime: "99.70%", latency: "340ms", requests: 2840 },
  { name: "Recommendation Service", host: "localhost:8006", status: "healthy", uptime: "99.88%", latency: "45ms", requests: 3200 },
];

const RATE_LIMIT_RULES = [
  { endpoint: "POST /api/auth/login", tier: "Public", limit: "10 req/min", backend: "Valkey", allowed: 8821, blocked: 143 },
  { endpoint: "POST /api/auth/register", tier: "Public", limit: "10 req/min", backend: "Valkey", allowed: 4201, blocked: 38 },
  { endpoint: "GET /api/student/*", tier: "Student", limit: "30 req/min", backend: "Valkey", allowed: 42100, blocked: 89 },
  { endpoint: "POST /api/agent/chat", tier: "AI Chat", limit: "20 req/min", backend: "Valkey", allowed: 12840, blocked: 412 },
  { endpoint: "GET /api/admin/*", tier: "Admin", limit: "60 req/min", backend: "Valkey", allowed: 5620, blocked: 4 },
];

const genTrafficChart = () =>
  ["00:00","03:00","06:00","09:00","12:00","15:00","18:00","21:00"].map(t => ({
    t,
    allowed: Math.floor(3000 + Math.random() * 8000),
    blocked: Math.floor(50 + Math.random() * 400),
  }));

const genLatencyChart = () =>
  SERVICES.map(s => ({
    name: s.name.replace(" Service", "").replace("API ", "GW"),
    latency: parseFloat(s.latency),
  }));

function StatusBadge({ status }) {
  const map = { healthy: "bg-emerald-100 text-emerald-700 border-emerald-200", degraded: "bg-amber-100 text-amber-700 border-amber-200", offline: "bg-red-100 text-red-700 border-red-200" };
  const Icon = status === "healthy" ? CheckCircle : status === "degraded" ? AlertTriangle : XCircle;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${map[status]}`}>
      <Icon className="w-3.5 h-3.5" /> {status}
    </span>
  );
}

export default function RoutingLayer() {
  const [traffic, setTraffic] = useState(genTrafficChart());
  const [latency, setLatency] = useState(genLatencyChart());
  const ref = useRef(null);

  useEffect(() => {
    ref.current = setInterval(() => {
      setTraffic(genTrafficChart());
    }, 4000);
    return () => clearInterval(ref.current);
  }, []);

  const totalAllowed = RATE_LIMIT_RULES.reduce((s, r) => s + r.allowed, 0);
  const totalBlocked = RATE_LIMIT_RULES.reduce((s, r) => s + r.blocked, 0);
  const blockRate = ((totalBlocked / (totalAllowed + totalBlocked)) * 100).toFixed(2);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Routing Layer</h1>
          <p className="text-muted-foreground mt-1">API Gateway health, load balancer status &amp; rate limiter stats.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />Gateway Online
          </span>
          <button className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-border hover:bg-slate-50 transition-colors" onClick={() => setTraffic(genTrafficChart())}>
            <RefreshCw className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </header>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Services Up", value: `${SERVICES.filter(s => s.status === "healthy").length} / ${SERVICES.length}`, icon: <Activity className="w-5 h-5" />, color: "emerald" },
          { label: "Total Requests", value: SERVICES.reduce((a, s) => a + s.requests, 0).toLocaleString(), icon: <Globe className="w-5 h-5" />, color: "blue" },
          { label: "Requests Blocked", value: totalBlocked.toLocaleString(), icon: <Shield className="w-5 h-5" />, color: "amber" },
          { label: "Block Rate", value: `${blockRate}%`, icon: <Lock className="w-5 h-5" />, color: "purple" },
        ].map(k => (
          <motion.div key={k.label} whileHover={{ y: -3 }} className="glass-card p-5 rounded-2xl">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${k.color === "emerald" ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600" : k.color === "blue" ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600" : k.color === "amber" ? "bg-amber-50 dark:bg-amber-900/20 text-amber-600" : "bg-purple-50 dark:bg-purple-900/20 text-purple-600"}`}>{k.icon}</div>
            <p className="text-sm text-muted-foreground font-medium">{k.label}</p>
            <h3 className="text-2xl font-bold">{k.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Gateway Architecture Note */}
      <div className="glass-card rounded-2xl p-5 flex items-start gap-4 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-900/50 dark:to-blue-900/10 border border-blue-100 dark:border-blue-800">
        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0 text-blue-600">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <p className="font-semibold text-blue-900 dark:text-blue-200">Routing Stack: FastAPI Gateway → Microservices</p>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-0.5">
            Local: <strong>FastAPI API Gateway</strong> + <strong>Valkey</strong> rate limiting.
            Production (planned): <strong>Nginx / Traefik</strong> Ingress Controller → FastAPI Gateway → Services.
            Future: <strong>Istio + Envoy</strong> service mesh for L7 load balancing, mTLS, and distributed tracing.
          </p>
        </div>
      </div>

      {/* Service Health Grid */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2"><Activity className="w-5 h-5 text-blue-500" /> Ingress &amp; Service Health</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>{["Service", "Host", "Status", "Uptime", "Avg Latency", "Requests (24h)"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SERVICES.map(s => (
                <tr key={s.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4 font-semibold">{s.name}</td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{s.host}</td>
                  <td className="px-6 py-4"><StatusBadge status={s.status} /></td>
                  <td className="px-6 py-4">{s.uptime}</td>
                  <td className="px-6 py-4 font-medium">{s.latency}</td>
                  <td className="px-6 py-4">{s.requests.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Traffic chart + latency bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Traffic — Allowed vs Blocked</h2>
            <span className="flex items-center text-xs text-emerald-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-ping inline-block" /> LIVE
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={traffic} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="t" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }} />
                <Legend />
                <Bar dataKey="allowed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="blocked" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6">
          <h2 className="text-lg font-semibold mb-4">Service Latency (ms)</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latency} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={60} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="latency" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Rate Limiter Stats */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" /> Rate Limiter Stats (Valkey Backend)
          </h2>
          <p className="text-xs text-muted-foreground mt-1">Fixed Window Counter — key: <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono">rate_limit:{"{tier}"}:{"{ip_or_uid}"}</code></p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>{["Endpoint", "Tier", "Limit", "Backend", "Allowed (24h)", "Blocked (24h)", "Block %"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RATE_LIMIT_RULES.map(r => {
                const bpct = ((r.blocked / (r.allowed + r.blocked)) * 100).toFixed(2);
                return (
                  <tr key={r.endpoint} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs">{r.endpoint}</td>
                    <td className="px-6 py-4"><span className={`px-2 py-0.5 rounded text-xs font-medium border ${r.tier === "Public" ? "bg-slate-100 text-slate-700 border-slate-200" : r.tier === "AI Chat" ? "bg-purple-100 text-purple-700 border-purple-200" : r.tier === "Admin" ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-emerald-100 text-emerald-700 border-emerald-200"}`}>{r.tier}</span></td>
                    <td className="px-6 py-4 font-medium">{r.limit}</td>
                    <td className="px-6 py-4 text-muted-foreground">{r.backend}</td>
                    <td className="px-6 py-4 text-emerald-600 font-semibold">{r.allowed.toLocaleString()}</td>
                    <td className="px-6 py-4 text-red-500 font-semibold">{r.blocked.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${parseFloat(bpct) > 3 ? "text-red-500" : "text-slate-500"}`}>{bpct}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
