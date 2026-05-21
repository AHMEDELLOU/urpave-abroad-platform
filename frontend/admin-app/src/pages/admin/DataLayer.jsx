import { useState } from "react";
import { motion } from "framer-motion";
import { Database, HardDrive, CheckCircle, XCircle, RefreshCw, BarChart2, FileText, Table } from "lucide-react";

const DBS = [
  {
    id: "postgres",
    name: "PostgreSQL",
    type: "RDBMS",
    role: "System of Record",
    color: "blue",
    icon: <Database className="w-5 h-5" />,
    status: "connected",
    host: "localhost:5432",
    db: "urpave_db",
    tables: ["users", "applications", "payments", "universities", "programs"],
    stats: { totalRows: "42,391", size: "128 MB", connections: 7, queryTime: "2ms" },
    rationale: "Structured data with ACID transactions. Ensures payment records are always linked to valid applications.",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    type: "NoSQL (Cold Log Store)",
    role: "Analytics & Logs",
    color: "emerald",
    icon: <FileText className="w-5 h-5" />,
    status: "connected",
    host: "localhost:27017",
    db: "urpave_logs",
    collections: ["chat_history", "ai_logs", "kafka_event_snapshots", "activity_logs"],
    stats: { totalDocs: "218,740", size: "2.1 GB", connections: 3, queryTime: "8ms" },
    rationale: "Unstructured / semi-structured data (AI logs, Kafka event snapshots). Horizontal scaling without schema constraints.",
  },
  {
    id: "minio",
    name: "MinIO",
    type: "Object Storage",
    role: "Cold Storage (Files)",
    color: "purple",
    icon: <HardDrive className="w-5 h-5" />,
    status: "connected",
    host: "localhost:9000",
    db: "urpave-bucket",
    buckets: ["passport-scans", "transcripts", "pdf-receipts", "profile-photos"],
    stats: { totalObjects: "9,412", size: "48.3 GB", bandwidth: "S3 API", queryTime: "signed URL" },
    rationale: "Large binary files (PDFs, images). Signed URLs ensure only authorized users access sensitive documents.",
  },
];

const colorMap = {
  blue: { badge: "bg-blue-100 text-blue-700 border-blue-200", icon: "bg-blue-50 dark:bg-blue-900/20 text-blue-600", dot: "bg-blue-500" },
  emerald: { badge: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600", dot: "bg-emerald-500" },
  purple: { badge: "bg-purple-100 text-purple-700 border-purple-200", icon: "bg-purple-50 dark:bg-purple-900/20 text-purpleald-600", dot: "bg-purple-500" },
};

function DbCard({ db, selected, onSelect }) {
  const c = colorMap[db.color];
  return (
    <motion.button whileHover={{ y: -3 }} onClick={() => onSelect(db.id === selected ? null : db.id)} className={`glass-card p-5 rounded-2xl text-left w-full transition-all ${selected === db.id ? "ring-2 ring-blue-500" : ""}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.icon}`}>{db.icon}</div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${c.badge}`}>{db.type}</span>
      </div>
      <h3 className="font-bold text-lg">{db.name}</h3>
      <p className="text-sm text-muted-foreground">{db.role}</p>
      <div className="mt-3 flex items-center gap-2">
        {db.status === "connected"
          ? <><CheckCircle className="w-4 h-4 text-emerald-500" /><span className="text-xs font-medium text-emerald-600">Connected</span></>
          : <><XCircle className="w-4 h-4 text-red-500" /><span className="text-xs font-medium text-red-600">Offline</span></>
        }
        <span className="text-xs text-muted-foreground ml-auto">{db.host}</span>
      </div>
    </motion.button>
  );
}

export default function DataLayer() {
  const [selected, setSelected] = useState("postgres");
  const db = DBS.find(d => d.id === selected);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Data Layer</h1>
          <p className="text-muted-foreground mt-1">Polyglot persistence — RDBMS, NoSQL &amp; Object Storage health &amp; management.</p>
        </div>
        <span className="flex items-center text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />3 / 3 Connected
        </span>
      </header>

      {/* DB Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {DBS.map(d => <DbCard key={d.id} db={d} selected={selected} onSelect={setSelected} />)}
      </div>

      {/* Detail Panel */}
      {db && (
        <motion.div key={db.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{db.name} — Detail</h2>
              <p className="text-muted-foreground text-sm">{db.host} / {db.db}</p>
            </div>
            <button className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-border hover:bg-slate-100 transition-colors">
              <RefreshCw className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(db.stats).map(([k, v]) => (
              <div key={k} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-border">
                <p className="text-xs text-muted-foreground capitalize mb-1">{k.replace(/([A-Z])/g, " $1")}</p>
                <p className="font-bold text-lg">{v}</p>
              </div>
            ))}
          </div>

          {/* Collections / Tables / Buckets */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Table className="w-4 h-4 text-blue-500" />
              {db.tables ? "Tables" : db.collections ? "Collections" : "Buckets"}
            </h3>
            <div className="flex flex-wrap gap-2">
              {(db.tables || db.collections || db.buckets || []).map(item => (
                <span key={item} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-mono border border-border">{item}</span>
              ))}
            </div>
          </div>

          {/* Rationale */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
            <p className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">Architecture Rationale</p>
            <p className="text-sm text-blue-900 dark:text-blue-200">{db.rationale}</p>
          </div>

          {/* Health Check Simulation */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2"><BarChart2 className="w-4 h-4 text-emerald-500" /> Health Checks</h3>
            <div className="space-y-2">
              {[
                { check: "Ping / CONNECT", result: "OK", latency: "1ms" },
                { check: "Auth / Credentials", result: "OK", latency: "—" },
                { check: "Read Sample Query", result: "OK", latency: db.stats.queryTime },
                { check: "Write Permission", result: "OK", latency: "—" },
              ].map(h => (
                <div key={h.check} className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-border text-sm">
                  <span className="text-foreground font-medium">{h.check}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground text-xs">{h.latency}</span>
                    <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> {h.result}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Architecture Summary Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border"><h2 className="text-lg font-semibold">Polyglot Persistence Strategy</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>{["Type", "Technology", "Usage", "Rationale"].map(h => <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                ["RDBMS", "PostgreSQL", "Users, Apps, Payments, Universities", "ACID transactions & relational integrity"],
                ["NoSQL", "MongoDB", "Chat History, AI Logs, Event Payloads", "Flexible schema, horizontal scaling"],
                ["Object Storage", "MinIO (S3)", "Passport Scans, Transcripts, PDFs", "Large binaries via secure signed URLs"],
                ["Cache", "Redis / Valkey", "Sessions, Rate limiting, Content cache", "In-memory speed (<10ms p99)"],
              ].map(([t, tech, usage, rat]) => (
                <tr key={t} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4 font-semibold">{t}</td>
                  <td className="px-6 py-4 font-mono text-blue-600 dark:text-blue-400">{tech}</td>
                  <td className="px-6 py-4 text-muted-foreground">{usage}</td>
                  <td className="px-6 py-4 text-muted-foreground">{rat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
