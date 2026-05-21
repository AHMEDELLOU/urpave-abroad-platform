import { useState } from "react";
import { motion } from "framer-motion";
import { GitBranch, Box, Cpu, Layers, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

const C4_DIAGRAMS = [
  {
    id: "c4-l1-context",
    level: "L1",
    title: "System Context",
    description: "Shows the entire Urpave Abroad platform as a single system, with its users (Student, Admin) and external dependencies (Email, Ollama LLM, MinIO).",
    icon: <Layers className="w-5 h-5" />,
    color: "blue",
    mermaid: `graph TD
  Student["👤 Student\\nProspective applicant"] -->|Browses, applies, chats| URPAVE
  Admin["🛡️ Admin\\nUrpave employee"] -->|Reviews, manages| URPAVE
  URPAVE["🏛️ Urpave Abroad Platform\\nAI-guided study abroad"]
  URPAVE -->|Sends emails| Email["📧 Email Service\\n(SMTP/SendGrid)"]
  URPAVE -->|Queries AI| Ollama["🤖 Ollama LLM\\nQwen2.5 Local"]
  URPAVE -->|Stores files| MinIO["📦 MinIO\\nObject Storage (S3)"]
  URPAVE -->|Events| Redpanda["⚡ Redpanda\\nKafka-compatible EDA"]
  style URPAVE fill:#1e40af,color:#fff,stroke:#1e3a8a`,
    keyPoints: ["Urpave as a black box to external users", "Only 2 user types: Student and Admin", "3 external systems: Email, Ollama, MinIO"],
  },
  {
    id: "c4-l2-containers",
    level: "L2",
    title: "Container Diagram",
    description: "Decomposes the platform into runnable containers: 2 frontend apps, API Gateway, 5 backend microservices, and 4 data stores.",
    icon: <Box className="w-5 h-5" />,
    color: "purple",
    mermaid: `graph TB
  subgraph Frontend
    SPA["📱 Student Web App\\n(React/Vite :5173)"]
    AdminApp["🖥️ Admin Panel\\n(React/Vite :5174)"]
  end
  subgraph Gateway["API Gateway :8001"]
    GW["🔀 FastAPI Gateway\\nAuth · Rate Limit · Proxy"]
  end
  subgraph Services
    AuthSvc["🔐 Auth Service :8002"]
    AppSvc["📝 Application Service :8003"]
    DocSvc["📁 Document Service :8004"]
    AgentSvc["🤖 AI Agent :8005"]
    RecSvc["🎯 RecSys :8006"]
  end
  subgraph Storage
    PG[("🐘 PostgreSQL\\nRDBMS")]
    Mongo[("🍃 MongoDB\\nNoSQL Logs")]
    Valkey[("⚡ Valkey\\nCache+RateLimit")]
    Redpanda["📨 Redpanda\\nEvent Bus"]
  end
  SPA & AdminApp --> GW
  GW --> AuthSvc & AppSvc & DocSvc & AgentSvc & RecSvc
  AppSvc --> PG & Redpanda
  DocSvc --> Mongo
  AgentSvc --> Mongo & Valkey
  RecSvc --> Redpanda & Valkey
  GW --> Valkey
  style GW fill:#7c3aed,color:#fff,stroke:#6d28d9`,
    keyPoints: ["API Gateway is the single entry point", "Valkey used for BOTH caching AND rate limiting", "Redpanda connects AppSvc → RecSys (fan-out)"],
  },
  {
    id: "c4-l3-gateway",
    level: "L3",
    title: "API Gateway Components",
    description: "Shows the internal middleware pipeline of the API Gateway: Router → Auth Guard → Rate Limiter → Logger → Proxy.",
    icon: <Cpu className="w-5 h-5" />,
    color: "amber",
    mermaid: `graph LR
  Req["📥 Incoming Request"] --> Router
  Router["🔀 Router\\nFastAPI/APIRouter"] --> AuthGuard
  AuthGuard["🔐 Auth Guard\\nJWT Verification"] --> RateLimiter
  RateLimiter["⚡ Rate Limiter\\nValkey Fixed Window"] --> Logger
  Logger["📋 Request Logger\\nCorrelation ID: X-Request-ID"] --> Proxy
  Proxy["🔁 Service Proxy\\nhttpx client"] --> Upstream["⬆️ Upstream Microservice"]
  RateLimiter -.->|"rate_limit:{type}:{id}"| Valkey[("⚡ Valkey")]
  style RateLimiter fill:#d97706,color:#fff,stroke:#b45309
  style AuthGuard fill:#1e40af,color:#fff,stroke:#1e3a8a`,
    keyPoints: ["Rate Limiter hits Valkey for every request", "Auth Guard validates JWT before forwarding", "X-Request-ID enables distributed tracing"],
  },
  {
    id: "c4-l3-appsvc",
    level: "L3",
    title: "Application Service Components",
    description: "Internal breakdown of the Application Service: Controller → Business Logic → Repository (PostgreSQL) + Event Publisher (Kafka).",
    icon: <Cpu className="w-5 h-5" />,
    color: "emerald",
    mermaid: `graph LR
  API["📥 App Controller\\nFastAPI endpoints"] --> Logic
  Logic["⚙️ Business Logic\\nValidation & Rules"] --> Repo
  Logic --> Publisher
  Repo["🗄️ Repository\\nSQLAlchemy → PostgreSQL"]
  Publisher["📨 Event Publisher\\nKafka/Redpanda client"]
  Publisher -->|"student.application.created"| Redpanda["📨 Redpanda"]
  Repo --> PG[("🐘 PostgreSQL")]
  style Logic fill:#059669,color:#fff,stroke:#047857
  style Publisher fill:#2563eb,color:#fff,stroke:#1d4ed8`,
    keyPoints: ["Every state change emits a Kafka event", "Repository pattern abstracts SQLAlchemy", "Events enable async notification & RecSys updates"],
  },
  {
    id: "c4-l3-docsvc",
    level: "L3",
    title: "Document Service Components",
    description: "Upload Controller → MinIO Client (binary files) + Metadata Repo (MongoDB) + Review Module (admin approval workflow).",
    icon: <Cpu className="w-5 h-5" />,
    color: "pink",
    mermaid: `graph LR
  Upload["📤 Upload Controller\\nMultipart FastAPI"] --> MinIO
  Upload --> Meta
  MinIO["📦 MinIO Client\\nS3 SDK → Signed URLs"]
  Meta["🍃 Metadata Repo\\nMongoDB Client"]
  Review["✅ Review Module\\nAdmin Approval Workflow"] --> Meta
  Meta --> MongoDB[("🍃 MongoDB")]
  MinIO --> Storage[("📁 MinIO Bucket")]
  style Upload fill:#be185d,color:#fff,stroke:#9d174d
  style MinIO fill:#7c3aed,color:#fff,stroke:#6d28d9`,
    keyPoints: ["Binary files go to MinIO only — not DB", "Signed URLs for secure access", "MongoDB stores metadata + review status"],
  },
  {
    id: "c4-l3-agent",
    level: "L3",
    title: "AI Agent Service Components",
    description: "Chat API → Prompt Builder → Ollama Client (Qwen2.5) with Redis/Valkey Chat Memory for context persistence.",
    icon: <Cpu className="w-5 h-5" />,
    color: "blue",
    mermaid: `graph LR
  Chat["💬 Chat API\\nFastAPI endpoint"] --> Prompt
  Chat --> Memory
  Prompt["📝 Prompt Builder\\nSystem instructions + context"]
  Memory["🧠 Chat Memory\\nMem0 + Valkey"] --> Ollama
  Prompt --> Ollama
  Ollama["🤖 Ollama Client\\nQwen2.5 via HTTP"]
  Memory --> Valkey[("⚡ Valkey\\nSession context")]
  style Ollama fill:#1e40af,color:#fff,stroke:#1e3a8a
  style Memory fill:#7c3aed,color:#fff,stroke:#6d28d9`,
    keyPoints: ["Valkey stores conversation context (5min TTL)", "Fallback to rule-based if Ollama offline", "Prompt Builder enforces disclaimer rules"],
  },
  {
    id: "c4-l3-recsys",
    level: "L3",
    title: "Recommendation Service Components",
    description: "Kafka Event Consumer updates the Hybrid Engine (Popularity + Content-based), results are cached in Valkey for fast serving.",
    icon: <Cpu className="w-5 h-5" />,
    color: "emerald",
    mermaid: `graph LR
  Consumer["📨 Event Consumer\\nKafka/Redpanda client"] --> Engine
  Consumer -->|"recsys.user.activity"| Redpanda["📨 Redpanda"]
  Engine["🎯 Hybrid Engine\\nPopularity + Content-based"]
  API["🔌 RecSys API\\nFastAPI"] --> CacheSync
  CacheSync["⚡ Cache Sync\\nValkey client"] -->|miss| Engine
  CacheSync --> Valkey[("⚡ Valkey")]
  Engine --> Result["📋 Ranked Universities"]
  style Engine fill:#059669,color:#fff,stroke:#047857
  style CacheSync fill:#d97706,color:#fff,stroke:#b45309`,
    keyPoints: ["Kafka consumer keeps model up-to-date in real-time", "Valkey cache-aside: check cache before computing", "Same event stream feeds both RecSys and Analytics"],
  },
];

const colorMap = {
  blue: { badge: "bg-blue-100 text-blue-700 border-blue-200", levelBg: "bg-blue-600" },
  purple: { badge: "bg-purple-100 text-purple-700 border-purple-200", levelBg: "bg-purple-600" },
  amber: { badge: "bg-amber-100 text-amber-700 border-amber-200", levelBg: "bg-amber-600" },
  emerald: { badge: "bg-emerald-100 text-emerald-700 border-emerald-200", levelBg: "bg-emerald-600" },
  pink: { badge: "bg-pink-100 text-pink-700 border-pink-200", levelBg: "bg-pink-600" },
};

function DiagramCard({ diagram }) {
  const [expanded, setExpanded] = useState(false);
  const c = colorMap[diagram.color];
  return (
    <motion.div whileHover={{ y: -2 }} className="glass-card rounded-3xl overflow-hidden">
      <button className="w-full text-left p-6 flex items-start justify-between gap-4" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white ${c.levelBg}`}>{diagram.icon}</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${c.badge}`}>{diagram.level}</span>
              <h3 className="font-semibold">{diagram.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{diagram.description}</p>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0 mt-1" /> : <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />}
      </button>

      {expanded && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="border-t border-border">
          {/* Mermaid code display */}
          <div className="p-6 space-y-4">
            <div className="rounded-2xl bg-slate-900 p-4 overflow-x-auto">
              <pre className="text-xs text-slate-300 font-mono leading-relaxed whitespace-pre">{diagram.mermaid}</pre>
            </div>
            <div className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-border">
              <div className="text-lg shrink-0">💡</div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Key Architecture Points</p>
                <ul className="space-y-1">
                  {diagram.keyPoints.map(pt => (
                    <li key={pt} className="text-sm flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">→</span>{pt}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View full diagram in <code className="font-mono">docs/task_block_3/c4_diagrams.md</code></span>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function C4Diagrams() {
  const levels = [
    { id: "L1", label: "Context", count: C4_DIAGRAMS.filter(d => d.level === "L1").length },
    { id: "L2", label: "Container", count: C4_DIAGRAMS.filter(d => d.level === "L2").length },
    { id: "L3", label: "Component", count: C4_DIAGRAMS.filter(d => d.level === "L3").length },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">C4 Architecture Diagrams</h1>
          <p className="text-muted-foreground mt-1">7 diagrams across Context, Container &amp; Component levels — updated for Block 3 infrastructure.</p>
        </div>
        <div className="flex items-center gap-2">
          {levels.map(l => (
            <div key={l.id} className="text-center px-4 py-2 glass-card rounded-xl">
              <p className="text-lg font-bold">{l.count}</p>
              <p className="text-xs text-muted-foreground">{l.id} · {l.label}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Coverage summary */}
      <div className="glass-card rounded-2xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white border-none">
        {[
          { label: "Kafka/Redpanda", desc: "L2 + L3 App & RecSys", ok: true },
          { label: "Redis/Valkey", desc: "L2 + L3 Agent & RecSys", ok: true },
          { label: "RDBMS + NoSQL", desc: "L2 Container, L3 Doc Svc", ok: true },
          { label: "Routing Layer", desc: "L3 Gateway pipeline", ok: true },
        ].map(item => (
          <div key={item.label} className="flex items-start gap-2">
            <span className="text-emerald-400 mt-0.5">✅</span>
            <div>
              <p className="text-sm font-semibold text-white">{item.label}</p>
              <p className="text-xs text-slate-400">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* L1 */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-lg font-semibold">Level 1 — System Context</h2>
          <span className="text-xs text-muted-foreground">"Zoom out" view</span>
        </div>
        <div className="space-y-4">
          {C4_DIAGRAMS.filter(d => d.level === "L1").map(d => <DiagramCard key={d.id} diagram={d} />)}
        </div>
      </section>

      {/* L2 */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center">
            <Box className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-lg font-semibold">Level 2 — Container Diagram</h2>
          <span className="text-xs text-muted-foreground">All runnable units</span>
        </div>
        <div className="space-y-4">
          {C4_DIAGRAMS.filter(d => d.level === "L2").map(d => <DiagramCard key={d.id} diagram={d} />)}
        </div>
      </section>

      {/* L3 */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-lg font-semibold">Level 3 — Component Diagrams</h2>
          <span className="text-xs text-muted-foreground">Internal service breakdown</span>
        </div>
        <div className="space-y-4">
          {C4_DIAGRAMS.filter(d => d.level === "L3").map(d => <DiagramCard key={d.id} diagram={d} />)}
        </div>
      </section>

      {/* Doc link */}
      <div className="glass-card rounded-2xl p-5 flex items-center gap-4 border border-blue-100 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10">
        <GitBranch className="w-5 h-5 text-blue-500 shrink-0" />
        <div>
          <p className="font-semibold text-sm">Full source in docs</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            All Mermaid diagram sources: <code className="font-mono">docs/task_block_3/c4_diagrams.md</code>
          </p>
        </div>
      </div>
    </div>
  );
}
