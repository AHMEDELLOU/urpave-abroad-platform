import { useState } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  Download, 
  Search, 
  Filter, 
  Printer,
  ExternalLink,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";

const receipts = [
  { id: "RCP-2026-001", date: "Oct 12, 2026", amount: "$250.00", category: "Registration Fee", university: "Urpave Abroad", status: "Verified" },
  { id: "RCP-2026-002", date: "Oct 18, 2026", amount: "$150.00", category: "Translation Service", university: "Urpave Abroad", status: "Verified" },
];

function generateReceiptText(rcp) {
  return `
===========================
URPAVE ABROAD — RECEIPT
===========================
Receipt ID:    ${rcp.id}
Date:          ${rcp.date}
Category:      ${rcp.category}
University:    ${rcp.university}
Amount:        ${rcp.amount}
Status:        ${rcp.status}
===========================
Thank you for choosing Urpave Abroad.
Generated: ${new Date().toLocaleString()}
`.trim();
}

function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ReceiptsPage() {
  const [search, setSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const filtered = receipts.filter(
    (r) =>
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = async (rcp) => {
    setDownloadingId(rcp.id);
    await new Promise((r) => setTimeout(r, 800));
    downloadTextFile(generateReceiptText(rcp), `${rcp.id}.txt`);
    setDownloadingId(null);
    toast.success(`Receipt ${rcp.id} downloaded!`);
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    await new Promise((r) => setTimeout(r, 1000));
    receipts.forEach((rcp) => {
      downloadTextFile(generateReceiptText(rcp), `${rcp.id}.txt`);
    });
    setDownloadingAll(false);
    toast.success(`${receipts.length} receipts downloaded!`);
  };

  const handlePrint = (rcp) => {
    const content = generateReceiptText(rcp);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(`<pre style="font-family:monospace;white-space:pre;">${content}</pre>`);
      win.document.close();
      win.print();
    }
  };

  const handleView = (rcp) => {
    toast.info(`Viewing receipt ${rcp.id}`, { description: `${rcp.category} — ${rcp.amount} on ${rcp.date}` });
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Receipts & Invoices</h1>
          <p className="text-muted-foreground mt-1">Download and manage your official payment records.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownloadAll}
            disabled={downloadingAll}
            className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-all disabled:opacity-70"
          >
            {downloadingAll ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{downloadingAll ? "Downloading..." : "Download All"}</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center p-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-100 dark:border-slate-800 rounded-[2rem]">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by receipt ID or category..."
            className="w-full pl-12 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <button
          onClick={() => setSearch("")}
          className="flex items-center space-x-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl text-sm font-bold border border-slate-100 dark:border-slate-800 hover:bg-slate-100 transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span>2026</span>
        </button>
      </div>

      {/* Grid of Receipts */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No receipts match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((rcp, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              key={rcp.id}
              className="group glass-card rounded-[2.5rem] bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl transition-all"
            >
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shadow-sm">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100/50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    {rcp.status}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Receipt ID</p>
                  <h3 className="text-lg font-black tracking-tight">{rcp.id}</h3>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Category</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{rcp.category}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Date</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{rcp.date}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-4 border-t border-slate-50 dark:border-slate-800">
                    <span className="text-slate-500">Amount</span>
                    <span className="text-xl font-black text-[#0f3b7f] dark:text-blue-400">{rcp.amount}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <button
                    onClick={() => handleDownload(rcp)}
                    disabled={downloadingId === rcp.id}
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-xs hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70"
                  >
                    {downloadingId === rcp.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={() => handlePrint(rcp)}
                    title="Print receipt"
                    className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-2xl hover:text-blue-600 transition-colors active:scale-95"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleView(rcp)}
                    title="View receipt details"
                    className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-2xl hover:text-blue-600 transition-colors active:scale-95"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
