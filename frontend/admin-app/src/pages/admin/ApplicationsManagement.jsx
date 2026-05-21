import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Search,
  Filter,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Briefcase,
  GraduationCap,
  ExternalLink,
  Loader2,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { adminApi } from "../../api/adminApi";
import { toast } from "sonner";

export default function ApplicationsManagement() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setRefreshing(true);
    try {
      const response = await adminApi.applications.getAll();
      if (response.success) {
        setApps(response.data);
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to sync application pipeline.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await adminApi.applications.updateStatus(id, newStatus);
      if (res.success) {
        setApps(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
        toast.success(`Application ${newStatus} successfully.`);
      }
    } catch (error) {
      toast.error("Status update failed.");
    }
  };

  const filtered = apps.filter(app => {
    const matchesSearch = 
      app.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.study_preferences?.universityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "All Statuses" || 
      (statusFilter === "Pending" && app.status === "submitted") ||
      (statusFilter === "Reviewing" && app.status === "under_review") ||
      (statusFilter === "Accepted" && app.status === "approved") ||
      (statusFilter === "Rejected" && app.status === "rejected");

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-widest border border-blue-100">Live Pipeline</span>
            {refreshing && <Loader2 className="w-3 h-3 animate-spin text-blue-600" />}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Application Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Review and process student submissions in real-time.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchApplications}
            className="p-2.5 bg-white border border-border rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw className={`w-5 h-5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-border">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by student or university..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 transition-all font-medium shadow-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-border rounded-xl px-4 py-2.5 text-sm outline-none font-bold text-slate-600"
          >
            <option>All Statuses</option>
            <option>Pending</option>
            <option>Reviewing</option>
            <option>Accepted</option>
            <option>Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 min-h-[400px]">
        {loading && !refreshing ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 space-y-4">
             <Loader2 className="w-10 h-10 animate-spin text-[#0f3b7f]" />
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">Syncing Database...</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((app) => (
              <motion.div
                layout
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card group p-6 rounded-[2.5rem] border border-border bg-white dark:bg-slate-900/50 hover:shadow-xl transition-all relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                      {app.profiles?.avatar_url ? (
                        <img src={app.profiles.avatar_url} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-bold text-slate-400">{app.profiles?.full_name?.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground line-clamp-1">{app.profiles?.full_name || 'Anonymous Student'}</h3>
                      <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                         <Clock className="w-3.5 h-3.5 mr-1" />
                         {new Date(app.submitted_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-white/5">
                    <div className="flex items-center text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      <GraduationCap className="w-3 h-3 mr-1 text-blue-500" />
                      University
                    </div>
                    <div className="font-bold text-xs truncate">{app.study_preferences?.universityName || 'N/A'}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-white/5">
                    <div className="flex items-center text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      <Briefcase className="w-3 h-3 mr-1 text-orange-500" />
                      Program/Level
                    </div>
                    <div className="font-bold text-xs truncate">{app.study_preferences?.degreeLevel || 'N/A'}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                   <div className="text-[10px] font-mono font-bold text-slate-300">ID: {app.id.slice(0, 8)}</div>
                   <div className="flex items-center space-x-2">
                      {app.status === 'submitted' && (
                        <button 
                          onClick={() => handleUpdateStatus(app.id, 'under_review')}
                          className="px-4 py-2 bg-[#0f3b7f] text-white rounded-xl text-[10px] font-bold hover:opacity-90 transition-all shadow-md"
                        >
                          Start Review
                        </button>
                      )}
                      {app.status === 'under_review' && (
                        <div className="flex items-center space-x-2">
                           <button 
                            onClick={() => handleUpdateStatus(app.id, 'approved')}
                            className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all border border-emerald-100"
                           >
                              <CheckCircle className="w-4 h-4" />
                           </button>
                           <button 
                            onClick={() => handleUpdateStatus(app.id, 'rejected')}
                            className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all border border-red-100"
                           >
                              <XCircle className="w-4 h-4" />
                           </button>
                        </div>
                      )}
                      <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-all">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                   </div>
                </div>
              </motion.div>
            ))}
            {filtered.length === 0 && !loading && (
               <div className="col-span-full py-20 text-center opacity-30">
                  <FileText className="w-16 h-16 mx-auto mb-4" />
                  <p className="font-bold uppercase tracking-widest">Pipeline Clear.</p>
               </div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  let color = "";
  let label = "";
  switch (status) {
    case 'approved':
      color = "bg-emerald-50 text-emerald-600 border-emerald-100";
      label = "Accepted";
      break;
    case 'submitted':
      color = "bg-amber-50 text-amber-600 border-amber-100";
      label = "Pending";
      break;
    case 'under_review':
      color = "bg-blue-50 text-blue-600 border-blue-100";
      label = "Reviewing";
      break;
    case 'rejected':
      color = "bg-red-50 text-red-600 border-red-100";
      label = "Rejected";
      break;
    default:
      color = "bg-slate-50 text-slate-600 border-slate-100";
      label = status;
  }
  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${color}`}>
      {label}
    </span>
  );
}
