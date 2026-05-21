import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Download, 
  MoreVertical, 
  ExternalLink, 
  ShieldCheck, 
  Clock, 
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

const mockPayments = [
  { id: 1, student: "Ahmed Yilmaz", amount: "$3,250.00", method: "Crypto (USDT)", date: "2026-05-14 10:30", txHash: "0x74a...8f2", status: "Pending" },
  { id: 2, student: "Sarah Connor", amount: "$1,500.00", method: "Bank Transfer", date: "2026-05-14 11:15", txHash: "N/A", status: "Reviewing" },
  { id: 3, student: "Ivan Petrov", amount: "$6,500.00", method: "Credit Card", date: "2026-05-14 09:45", txHash: "CC_99827", status: "Verified" },
  { id: 4, student: "Li Na", amount: "$4,200.00", method: "Crypto (BTC)", date: "2026-05-13 16:20", txHash: "bc1q...x22", status: "Pending" },
  { id: 5, student: "Elena Rossi", amount: "$2,200.00", method: "Bank Transfer", date: "2026-05-12 14:00", txHash: "N/A", status: "Failed" },
];

export default function PaymentsVerification() {
  const [payments, setPayments] = useState(mockPayments);
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = payments.filter(p => 
    p.student.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.txHash.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const verifyPayment = (id) => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1200)), {
      loading: 'Verifying on-chain transaction...',
      success: 'Payment verified and student balance updated!',
      error: 'Verification failed'
    });
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'Verified' } : p));
  };

  const rejectPayment = (id) => {
    if (confirm("Reject this payment? The student will be notified.")) {
      setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'Failed' } : p));
      toast.error("Payment rejected.");
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Payments Verification</h1>
          <p className="text-muted-foreground mt-1">Audit and verify tuition fees, insurance payments, and service charges.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-slate-800 border border-border rounded-xl text-sm font-medium hover:bg-slate-50 shadow-sm transition-colors active:scale-95">
            <Download className="w-4 h-4" />
            <span>Financial Report</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Pending Review" value={`$${(payments.filter(p => p.status === 'Pending').length * 3500).toLocaleString()}`} icon={<Clock className="text-amber-500" />} />
        <StatCard title="Verified Today" value="$28,900" icon={<ShieldCheck className="text-emerald-500" />} />
        <StatCard title="Total Revenue (May)" value="$145,000" icon={<ArrowUpRight className="text-blue-500" />} />
      </div>

      <div className="glass-card rounded-3xl border border-border overflow-hidden bg-white dark:bg-slate-900/50 shadow-sm">
        <div className="p-6 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search by student or TX hash..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
            />
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-border rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors">Crypto Only</button>
            <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-border rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors">High Priority</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-slate-50/30 dark:bg-slate-800/30 border-b border-border uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4 font-bold text-slate-500">Student</th>
                <th className="px-6 py-4 font-bold text-slate-500">Amount</th>
                <th className="px-6 py-4 font-bold text-slate-500">Method</th>
                <th className="px-6 py-4 font-bold text-slate-500">Transaction Info</th>
                <th className="px-6 py-4 font-bold text-slate-500">Status</th>
                <th className="px-6 py-4 font-bold text-right text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <AnimatePresence>
                {filtered.map((pay, idx) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={pay.id} 
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group"
                  >
                    <td className="px-6 py-4 font-bold text-foreground">{pay.student}</td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-[#0f3b7f] dark:text-blue-400 text-base">{pay.amount}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{pay.method}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-mono bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded border border-slate-100 dark:border-slate-800 w-fit">
                        <span>{pay.txHash}</span>
                        {pay.txHash !== 'N/A' && <ExternalLink className="w-3 h-3 cursor-pointer hover:text-blue-500 transition-colors" />}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={pay.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {(pay.status === 'Pending' || pay.status === 'Reviewing') ? (
                          <>
                            <button 
                              onClick={() => verifyPayment(pay.id)}
                              className="px-4 py-1.5 bg-[#0f3b7f] text-white rounded-xl text-[10px] font-bold hover:opacity-90 transition-all shadow-md active:scale-95"
                            >
                              Verify
                            </button>
                            <button 
                              onClick={() => rejectPayment(pay.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Reject Payment"
                            >
                              <XCircle className="w-4.5 h-4.5" />
                            </button>
                          </>
                        ) : (
                          <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-border flex items-center justify-between bg-slate-50/20 dark:bg-slate-800/10">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Page 1 of 4</p>
          <div className="flex items-center space-x-2">
            <button className="p-2 border border-border rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-30" disabled>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-2 border border-border rounded-lg hover:bg-slate-100 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="glass-card p-6 rounded-[2rem] border border-border bg-white dark:bg-slate-900/50 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">{icon}</div>
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</h4>
      </div>
      <h3 className="text-3xl font-bold text-foreground">{value}</h3>
    </div>
  );
}

function StatusBadge({ status }) {
  let color = "";
  switch(status) {
    case 'Verified': color = "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800"; break;
    case 'Pending': color = "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800"; break;
    case 'Reviewing': color = "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800"; break;
    case 'Failed': color = "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"; break;
    default: color = "bg-slate-100 text-slate-700 border-slate-200";
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${color}`}>
      {status}
    </span>
  );
}
