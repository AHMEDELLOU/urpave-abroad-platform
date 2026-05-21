import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle,
  FileText,
  CreditCard,
  User,
  Plane,
  ChevronDown,
  Info,
  ExternalLink
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const initialCategories = [
  {
    id: "profile",
    name: "Profile & Identity",
    icon: <User className="w-5 h-5" />,
    items: [
      { id: "p1", task: "Complete personal profile", status: "done", desc: "Basic information and contact details.", path: "/profile" },
      { id: "p2", task: "Upload passport scan", status: "done", desc: "Clear scan of the main identity page.", path: "/documents" },
      { id: "p3", task: "Emergency contact info", status: "pending", desc: "Contact details of next of kin.", path: "/profile" },
    ],
  },
  {
    id: "academic",
    name: "Academic Documents",
    icon: <FileText className="w-5 h-5" />,
    items: [
      { id: "a1", task: "High School Diploma", status: "done", desc: "Original or notarized copy.", path: "/documents" },
      { id: "a2", task: "Academic Transcripts", status: "done", desc: "Grades from the last 3 years.", path: "/documents" },
      { id: "a3", task: "Language Proficiency", status: "error", desc: "IELTS/TOEFL or Russian prep certificate.", note: "Document expired last month.", path: "/documents" },
      { id: "a4", task: "Motivation Letter", status: "todo", desc: "500-word statement of purpose.", path: "/documents" },
    ],
  },
  {
    id: "financial",
    name: "Financials & Fees",
    icon: <CreditCard className="w-5 h-5" />,
    items: [
      { id: "f1", task: "Agency Registration Fee", status: "done", desc: "Initial processing fee.", path: "/payments" },
      { id: "f2", task: "Bank Statement (Proof of Funds)", status: "todo", desc: "Showing minimum required balance for visa.", path: "/documents" },
      { id: "f3", task: "University Tuition Deposit", status: "locked", desc: "Only after acceptance letter.", path: null },
    ],
  },
  {
    id: "travel",
    name: "Travel & Arrival",
    icon: <Plane className="w-5 h-5" />,
    items: [
      { id: "t1", task: "Visa Application", status: "locked", desc: "Requires invitation letter from university.", path: null },
      { id: "t2", task: "Flight Booking", status: "locked", desc: "After visa approval.", path: null },
    ],
  },
];

export default function ChecklistPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [expanded, setExpanded] = useState(["profile", "academic"]);
  const navigate = useNavigate();

  const toggleCategory = (id) => {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const totalItems = categories.reduce((acc, cat) => acc + cat.items.length, 0);
  const doneItems = categories.reduce(
    (acc, cat) => acc + cat.items.filter((i) => i.status === "done").length,
    0
  );
  const progress = Math.round((doneItems / totalItems) * 100);

  const handleResolve = (catId, itemId, path) => {
    if (path) {
      toast.info("Navigating to resolve this item...");
      navigate(path);
    } else {
      toast.info("This item will be unlocked automatically when prerequisites are met.");
    }
  };

  const markDone = (catId, itemId) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === catId
          ? {
              ...cat,
              items: cat.items.map((item) =>
                item.id === itemId ? { ...item, status: "done" } : item
              ),
            }
          : cat
      )
    );
    toast.success("Task marked as completed!");
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Requirement Checklist</h1>
          <p className="text-muted-foreground mt-1">Stay organized and track what's left for your application.</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center space-x-3 text-sm font-bold text-slate-700 dark:text-slate-200">
            <span>Overall Progress</span>
            <span className="text-blue-600 dark:text-blue-400">{progress}%</span>
          </div>
          <div className="w-64 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
            />
          </div>
          <p className="text-xs text-slate-400 font-medium">{doneItems} of {totalItems} tasks complete</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {categories.map((cat, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={cat.id}
            className="glass-card rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 backdrop-blur-sm"
          >
            <button
              onClick={() => toggleCategory(cat.id)}
              className="w-full flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl shadow-sm">
                  {cat.icon}
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {cat.items.filter((i) => i.status === "done").length} of {cat.items.length} tasks completed
                  </p>
                </div>
              </div>
              <motion.div animate={{ rotate: expanded.includes(cat.id) ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-5 h-5 text-slate-400" />
              </motion.div>
            </button>

            <AnimatePresence>
              {expanded.includes(cat.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 space-y-3">
                    {cat.items.map((item) => (
                      <div
                        key={item.id}
                        className={`group flex items-start space-x-4 p-4 rounded-2xl border transition-all ${
                          item.status === "done"
                            ? "bg-emerald-50/30 border-emerald-100/50 dark:bg-emerald-900/5 dark:border-emerald-900/20"
                            : item.status === "error"
                            ? "bg-red-50/30 border-red-100/50 dark:bg-red-900/5 dark:border-red-900/20"
                            : item.status === "locked"
                            ? "opacity-50 bg-slate-50/50 border-slate-100 dark:bg-slate-800/30 dark:border-slate-800/50 cursor-not-allowed"
                            : "bg-white dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-800"
                        }`}
                      >
                        {/* Status icon / check button */}
                        <button
                          disabled={item.status === "done" || item.status === "locked"}
                          onClick={() => item.status !== "done" && item.status !== "locked" && markDone(cat.id, item.id)}
                          className="mt-1 shrink-0 disabled:cursor-default"
                          title={item.status !== "done" && item.status !== "locked" ? "Mark as done" : undefined}
                        >
                          {item.status === "done" ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : item.status === "error" ? (
                            <AlertCircle className="w-5 h-5 text-red-500" />
                          ) : item.status === "pending" ? (
                            <Clock className="w-5 h-5 text-amber-500" />
                          ) : item.status === "locked" ? (
                            <Circle className="w-5 h-5 text-slate-300" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition-colors" />
                          )}
                        </button>

                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span
                              className={`text-sm font-bold ${
                                item.status === "done"
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-slate-800 dark:text-slate-200"
                              }`}
                            >
                              {item.task}
                            </span>
                            {item.status === "error" && (
                              <span className="text-[10px] font-black uppercase text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 px-2 py-0.5 rounded tracking-tighter">
                                Action Required
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                          {item.note && (
                            <div className="mt-2 flex items-center space-x-1.5 text-[11px] text-red-500 font-medium">
                              <Info className="w-3 h-3" />
                              <span>{item.note}</span>
                            </div>
                          )}
                        </div>

                        {["todo", "pending", "error"].includes(item.status) && (
                          <button
                            onClick={() => handleResolve(cat.id, item.id, item.path)}
                            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline px-2 py-1 flex items-center gap-1 shrink-0"
                          >
                            Resolve
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
