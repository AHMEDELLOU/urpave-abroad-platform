import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Activity, RefreshCw, Zap, Users, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Server, BarChart2, GitBranch, Info } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const TOPICS = [
  { name: "student.application.created", partitions: 3, replicationFactor: 1, msgRate: 42, retentionHours: 168 },
  { name: "student.document.uploaded", partitions: 2, replicationFactor: 1, msgRate: 18, retentionHours: 168 },
  { name: "admin.application.reviewed", partitions: 1, replicationFactor: 1, msgRate: 7, retentionHours: 720 },
  { name: "agent.chat.interaction", partitions: 4, replicationFactor: 1, msgRate: 95, retentionHours: 72 },
  { name: "recsys.user.activity", partitions: 6, replicationFactor: 1, msgRate: 130, retentionHours: 48 },
  { name: "notification.email.send", partitions: 2, replicationFactor: 1, msgRate: 12, retentionHours: 24 },
];

const CONSUMER_GROUPS = [
  { group: "notification-service", topic: "student.application.created", lag: 0, status: "healthy" },
  { group: "recsys-consumer", topic: "recsys.user.activity", lag: 5, status: "healthy" },
  { group: "analytics-aggregator", topic: "student.application.created", lag: 23, status: "warning" },
  { group: "document-processor", topic: "student.document.uploaded", lag: 0, status: "healthy" },
  { group: "email-dispatcher", topic: "notification.email.send", lag: 142, status: "critical" },
];

const COMPARISON = [
  { criterion: "Core Model", kafka: "Distributed Commit Log", rabbit: "Message Queue (AMQP)", nats: "Pub/Sub + Req/Reply" },
  { criterion: "Persistence", kafka: "✅ Durable (configurable)", rabbit: "❌ Transient (deleted after ACK)", nats: "⚠️ Optional (JetStream)" },
  { criterion: "Throughput", kafka: "✅ Millions/sec", rabbit: "⚠️ Thousands/sec", nats: "✅ Extreme low-latency" },
  { criterion: "Event Replay", kafka: "✅ Native (consumer offsets)", rabbit: "❌ Difficult", nats: "⚠️ Via JetStream" },
  { criterion: "Multi-consumer fanout", kafka: "✅ Same event → N groups", rabbit: "⚠️ Requires exchange setup", nats: "✅ Native wildcard subs" },
  { criterion: "Complexity", kafka: "⚠️ High (Redpanda removes ZK)", rabbit: "⚠️ Medium", nats: "✅ Very Low" },
  { criterion: "Chosen for Urpave", kafka: "✅ YES — Redpanda", rabbit: "❌ No", nats: "❌ No" },
];

const genStream = () =>
  Array.from({ length: 10 }, (_, i) => ({
    t: `${i * 5}s`,
    "app.created": Math.floor(Math.random() * 15) + 2,
    "chat.msg": Math.floor(Math.random() * 35) + 10,
    "recsys.event": Math.floor(Math.random() * 50) + 15,
  }));

function KpiCard({ label, value, icon, color }) {
  const colors = { blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600", purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600", amber: "bg-amber-50 dark:bg-amber-900/20 text-amber-600", emerald: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600" };
  return (
    <motion.div whileHover={{ y: -3 }} className="glass-card p-5 rounded-2xl">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>{icon}</div>
      <p className="text-sm text-muted-foreground font-medium">{label}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const map = { healthy: "bg-emerald-100 text-emerald-700 border-emerald-200", warning: "bg-amber-100 text-amber-700 border-amber-200", critical: "bg-red-100 text-red-700 border-red-200" };
  const Icon = status === "healthy" ? CheckCircle : AlertTriangle;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${map[status]}`}>
      <Icon className="w-3.5 h-3.5" /> {status}
    </span>
  );
}

export default function KafkaMonitoring() {
  const [stream, setStream] = useState(genStream());
  const [expanded, setExpanded] = useState(null);
  const [tab, setTab] = useState("overview");
  const ref = useRef(null);

  useEffect(() => {
    ref.current = setInterval(() => setStream(genStream()), 3000);
    return () => clearInterval(ref.current);
  }, []);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Kafka / EDA Monitoring</h1>
          <p className="text-muted-foreground mt-1">Redpanda event stream — topics, consumer lag &amp; throughput.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />Redpanda Healthy
          </span>
          <button className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-border hover:bg-slate-50 transition-colors" onClick={() => setStream(genStream())}>
            <RefreshCw className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </header>

      <div className="flex gap-2 border-b border-border pb-1">
        {[{ id: "overview", label: "Live Overview" }, { id: "comparison", label: "Kafka vs RabbitMQ vs NATS" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === t.id ? "bg-white dark:bg-slate-900 border border-b-white border-border text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.label}</button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard color="blue" icon={<Server className="w-5 h-5" />} label="Active Topics" value={TOPICS.length} />
            <KpiCard color="purple" icon={<Users className="w-5 h-5" />} label="Consumer Groups" value={CONSUMER_GROUPS.length} />
            <KpiCard color="amber" icon={<AlertTriangle className="w-5 h-5" />} label="High Lag Groups" value={CONSUMER_GROUPS.filter(g => g.status !== "healthy").length} />
            <KpiCard color="emerald" icon={<Zap className="w-5 h-5" />} label="Total Msg/s" value={TOPICS.reduce((a, t) => a + t.msgRate, 0)} />
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2"><Activity className="w-5 h-5 text-blue-500" /> Live Event Stream</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Auto-refreshes every 3 seconds</p>
              </div>
              <span className="flex items-center text-xs text-emerald-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-ping inline-block" /> LIVE
              </span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stream} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="t" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.12)" }} />
                  <Legend />
                  <Line type="monotone" dataKey="app.created" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="chat.msg" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="recsys.event" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-semibold flex items-center gap-2"><GitBranch className="w-5 h-5 text-purple-500" /> Topic Management</h2>
            </div>
            <div className="divide-y divide-border">
              {TOPICS.map(topic => (
                <div key={topic.name}>
                  <button className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors text-left" onClick={() => setExpanded(expanded === topic.name ? null : topic.name)}>
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span className="font-mono text-sm font-medium">{topic.name}</span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <span>{topic.partitions} partitions</span>
                      <span className="font-semibold text-foreground">{topic.msgRate} msg/s</span>
                      {expanded === topic.name ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>
                  {expanded === topic.name && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="px-6 pb-4 bg-slate-50/50 dark:bg-slate-900/30 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {[["Partitions", topic.partitions], ["Replication", topic.replicationFactor], ["Retention", `${topic.retentionHours}h`], ["Throughput", `${topic.msgRate} msg/s`]].map(([l, v]) => (
                        <div key={l}><span className="text-xs text-muted-foreground block">{l}</span><span className="font-semibold">{v}</span></div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-border">
              <h2 className="text-lg font-semibold flex items-center gap-2"><BarChart2 className="w-5 h-5 text-amber-500" /> Consumer Group Lag</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                  <tr>{["Group", "Topic", "Lag (msgs)", "Status"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {CONSUMER_GROUPS.map(g => (
                    <tr key={g.group} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium">{g.group}</td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{g.topic}</td>
                      <td className="px-6 py-4 font-bold">{g.lag}</td>
                      <td className="px-6 py-4"><StatusBadge status={g.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === "comparison" && (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center shrink-0"><Info className="w-6 h-6 text-blue-300" /></div>
              <div>
                <h2 className="text-lg font-bold text-white">Why Redpanda (Kafka-compatible)?</h2>
                <p className="text-slate-300 text-sm mt-2 leading-relaxed">Student journeys span multiple steps. We need <strong className="text-white">durable event replay</strong> so services can catch up after downtime, and the same event stream must be consumed by <strong className="text-white">multiple independent services</strong> simultaneously. Redpanda provides Kafka-API compatibility with zero Zookeeper overhead — practical locally, production-ready at scale.</p>
              </div>
            </div>
          </div>
          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-border"><h2 className="text-lg font-semibold">Broker Comparison Matrix</h2></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider w-1/4">Criterion</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-blue-600 uppercase tracking-wider">Kafka / Redpanda ✅</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">RabbitMQ</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">NATS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {COMPARISON.map(row => (
                    <tr key={row.criterion} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4 font-semibold">{row.criterion}</td>
                      <td className="px-6 py-4 text-blue-700 dark:text-blue-400 font-medium">{row.kafka}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.rabbit}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.nats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
