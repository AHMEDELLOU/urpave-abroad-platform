import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileCheck, 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileText,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../../api/adminApi";

export default function DocumentsReview() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      // Using simulated data from adminApi or fallback
      const data = [
        { id: 1, student: "Ahmed Yilmaz", type: "Passport", date: "2026-05-14", status: "Pending", priority: "High" },
        { id: 2, student: "Sarah Connor", type: "High School Diploma", date: "2026-05-14", status: "Reviewing", priority: "Medium" },
        { id: 3, student: "Ivan Petrov", type: "Transcript", date: "2026-05-13", status: "Pending", priority: "Low" },
        { id: 4, student: "Li Na", type: "Medical Certificate", date: "2026-05-12", status: "Reviewing", priority: "High" },
      ];
      setQueue(data);
    } catch (error) {
      toast.error("Failed to fetch document queue.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, action) => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1000)), {
      loading: `Processing ${action}...`,
      success: `Document ${action === 'Approve' ? 'Approved' : 'Rejected'} successfully!`,
      error: 'Action failed.'
    });
    setQueue(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Document Review Queue</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Verify student identity and academic credentials.</p>
        </div>
        <div className="flex items-center space-x-3">
          <span className="flex items-center text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200 px-3 py-1.5 rounded-xl uppercase tracking-widest">
            <Clock className="w-3 h-3 mr-2" /> {queue.length} Pending Actions
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="glass-card rounded-[2rem] overflow-hidden border border-border shadow-sm bg-white dark:bg-slate-900/50">
            <div className="p-6 border-b border-border bg-slate-50/30">
               <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search by student name..." 
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#0f3b7f]/20"
                  />
               </div>
            </div>

            <div className="overflow-x-auto min-h-[300px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#0f3b7f]" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hydrating Queue...</p>
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                    <tr>
                      <th className="px-8 py-4">Student</th>
                      <th className="px-8 py-4">Document Type</th>
                      <th className="px-8 py-4 text-center">Priority</th>
                      <th className="px-8 py-4 text-right">Verification Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {queue.map((doc) => (
                        <motion.tr 
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, x: -20 }}
                          key={doc.id} 
                          className="hover:bg-slate-50/50 transition-colors group"
                        >
                          <td className="px-8 py-5 font-bold text-slate-700 dark:text-slate-300">{doc.student}</td>
                          <td className="px-8 py-5">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText className="w-4 h-4" /></div>
                              <span className="font-semibold text-xs">{doc.type}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <span className={`px-2 py-1 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                              doc.priority === 'High' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                              {doc.priority}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg" title="Quick View"><Eye className="w-4 h-4" /></button>
                              <button 
                                onClick={() => handleVerify(doc.id, 'Approve')}
                                className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-[10px] font-bold hover:bg-emerald-700 transition-all shadow-md active:scale-95"
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => handleVerify(doc.id, 'Reject')}
                                className="px-4 py-1.5 bg-red-600 text-white rounded-xl text-[10px] font-bold hover:bg-red-700 transition-all shadow-md active:scale-95"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-[2rem] bg-slate-900 text-white border-none shadow-xl">
             <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-6 flex items-center">
               <ShieldCheck className="w-4 h-4 mr-2 text-emerald-400" /> Compliance Policies
             </h3>
             <ul className="space-y-4">
               <li className="flex items-start space-x-3 group">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 group-hover:scale-150 transition-transform"></div>
                 <p className="text-xs text-slate-300 leading-relaxed">Passports must have at least 6 months validity from entry date.</p>
               </li>
               <li className="flex items-start space-x-3 group">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 group-hover:scale-150 transition-transform"></div>
                 <p className="text-xs text-slate-300 leading-relaxed">Diplomas must be notarized and translated by certified agency.</p>
               </li>
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
