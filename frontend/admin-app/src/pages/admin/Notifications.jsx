import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, 
  Send, 
  Search, 
  Filter, 
  Trash2, 
  Clock, 
  Users, 
  Globe, 
  AlertCircle,
  MoreVertical,
  Plus,
  X,
  Target
} from "lucide-react";
import { toast } from "sonner";

const mockNotifications = [
  { id: 1, title: "University Admission Update", body: "Lomonosov MSU has updated its admission requirements for 2027.", target: "All Students", date: "2026-05-14 14:30", type: "Global" },
  { id: 2, title: "Visa Processing Delay", body: "Expected delays in visa processing for students from Turkey and Egypt.", target: "Turkey, Egypt", date: "2026-05-14 11:15", type: "Targeted" },
  { id: 3, title: "Tuition Fee Reminder", body: "Final deadline for Q3 tuition payments is June 1st.", target: "Active Students", date: "2026-05-13 16:20", type: "Urgent" },
  { id: 4, title: "New Document Requirement", body: "Please ensure all transcripts are notarized before upload.", target: "New Applicants", date: "2026-05-12 10:00", type: "Global" },
];

export default function Notifications() {
  const [notifs, setNotifs] = useState(mockNotifications);
  const [showModal, setShowModal] = useState(false);
  const [newNotif, setNewNotif] = useState({ title: "", body: "", target: "All Students", type: "Global" });

  const deleteNotif = (id) => {
    setNotifs(prev => prev.filter(n => n.id !== id));
    toast.success("Notification deleted from history.");
  };

  const handleSend = (e) => {
    e.preventDefault();
    const notif = {
      ...newNotif,
      id: Date.now(),
      date: new Date().toLocaleString()
    };
    setNotifs([notif, ...notifs]);
    setShowModal(false);
    setNewNotif({ title: "", body: "", target: "All Students", type: "Global" });
    toast.success("Broadcast sent to all selected students!");
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">System Notifications</h1>
          <p className="text-muted-foreground mt-1">Broadcast updates, alerts, and targeted messages to the student community.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95"
        >
          <Send className="w-5 h-5" />
          <span>New Broadcast</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-border">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search history..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button className="p-2 text-muted-foreground hover:bg-slate-100 rounded-lg">
              <Filter className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {notifs.map((n, idx) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={n.id} 
                  className="glass-card p-5 rounded-2xl border border-border bg-white dark:bg-slate-900/50 group hover:border-blue-300 transition-all shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        n.type === 'Urgent' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                      }`}>
                        <Bell className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground mb-1">{n.title}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-3">{n.body}</p>
                        <div className="flex items-center space-x-4 text-[10px] uppercase font-bold tracking-widest text-slate-400">
                          <span className="flex items-center text-[#0f3b7f] dark:text-blue-400"><Users className="w-3 h-3 mr-1.5" /> {n.target}</span>
                          <span className="flex items-center"><Clock className="w-3 h-3 mr-1.5" /> {n.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => deleteNotif(n.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-[2.5rem] bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Globe className="w-24 h-24" />
            </div>
            <h3 className="text-lg font-bold mb-4 relative z-10">Notification Stats</h3>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xs text-slate-400">Total Sent</span>
                <span className="font-bold">{notifs.length + 1200}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xs text-slate-400">Read Rate</span>
                <span className="font-bold text-emerald-400">84%</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xs text-slate-400">Delivered</span>
                <span className="font-bold text-blue-400">100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Broadcast Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
              <h2 className="text-2xl font-bold">New System Broadcast</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSend} className="p-8 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Message Title</label>
                <input 
                  required
                  type="text" 
                  value={newNotif.title}
                  onChange={(e) => setNewNotif({...newNotif, title: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="e.g. System Maintenance Update"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Message Body</label>
                <textarea 
                  required
                  rows={4}
                  value={newNotif.body}
                  onChange={(e) => setNewNotif({...newNotif, body: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 resize-none text-sm"
                  placeholder="Type your announcement here..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Target Audience</label>
                  <select 
                    value={newNotif.target}
                    onChange={(e) => setNewNotif({...newNotif, target: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
                  >
                    <option value="All Students">All Students</option>
                    <option value="Active Students">Active Students</option>
                    <option value="New Applicants">New Applicants</option>
                    <option value="Turkey, Egypt">Turkey & Egypt Only</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Urgency</label>
                  <select 
                    value={newNotif.type}
                    onChange={(e) => setNewNotif({...newNotif, type: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
                  >
                    <option value="Global">Standard</option>
                    <option value="Urgent">Urgent Alert</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-4 bg-[#0f3b7f] text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all mt-4">
                Send Broadcast Now
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
