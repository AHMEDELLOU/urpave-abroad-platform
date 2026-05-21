import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  MoreHorizontal,
  Search,
  X,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

export default function AppointmentsManagement() {
  const [appointments, setAppointments] = useState([
    { id: 1, student: "Ahmed Yilmaz", type: "Visa Consultation", date: "2026-05-15", time: "10:30 AM", status: "Upcoming" },
    { id: 2, student: "Sarah Connor", type: "University Interview", date: "2026-05-15", time: "02:00 PM", status: "Upcoming" },
    { id: 3, student: "Ivan Petrov", type: "Document Pickup", date: "2026-05-14", time: "09:00 AM", status: "Completed" },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [newApp, setNewApp] = useState({ student: "", type: "Visa Consultation", date: "", time: "" });
  const [loading, setLoading] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const app = { ...newApp, id: Date.now(), status: "Upcoming" };
      setAppointments([app, ...appointments]);
      setShowModal(false);
      setNewApp({ student: "", type: "Visa Consultation", date: "", time: "" });
      setLoading(false);
      toast.success("New appointment scheduled successfully!");
    }, 800);
  };

  const handleCancel = (id) => {
    if (confirm("Cancel this appointment? The student will be notified.")) {
      setAppointments(prev => prev.filter(a => a.id !== id));
      toast.error("Appointment cancelled.");
    }
  };

  const handleComplete = (id) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Completed' } : a));
    toast.success("Appointment marked as completed.");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Appointments Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage consultations and student interviews.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Schedule New</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="glass-card rounded-[2rem] overflow-hidden border border-border shadow-sm bg-white dark:bg-slate-900/50">
             <div className="p-6 border-b border-border bg-slate-50/30 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400">Daily Agenda</h3>
                <div className="flex items-center space-x-2">
                   <button className="p-1.5 hover:bg-slate-100 rounded-lg"><ChevronLeft className="w-4 h-4" /></button>
                   <span className="text-xs font-bold">Today, 15 May</span>
                   <button className="p-1.5 hover:bg-slate-100 rounded-lg"><ChevronRight className="w-4 h-4" /></button>
                </div>
             </div>
             <div className="p-6 space-y-4">
                <AnimatePresence>
                  {appointments.map((app) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={app.id} 
                      className="flex items-center justify-between p-4 rounded-2xl border border-border bg-slate-50/50 hover:bg-white transition-all group"
                    >
                       <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${
                            app.status === 'Completed' ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-blue-50 text-[#0f3b7f] border-blue-100'
                          }`}>
                             <span className="text-[10px] font-bold uppercase">{app.time.split(' ')[1]}</span>
                             <span className="text-sm font-bold -mt-1">{app.time.split(' ')[0]}</span>
                          </div>
                          <div>
                             <h4 className="font-bold text-sm">{app.student}</h4>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{app.type}</p>
                          </div>
                       </div>
                       <div className="flex items-center space-x-2">
                          {app.status === 'Upcoming' && (
                            <>
                              <button 
                                onClick={() => handleComplete(app.id)}
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => handleCancel(app.id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          {app.status === 'Completed' && <CheckCircle className="w-5 h-5 text-emerald-500 opacity-40 mr-2" />}
                          <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl"><MoreHorizontal className="w-4 h-4" /></button>
                       </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="glass-card p-8 rounded-[2.5rem] bg-slate-900 text-white border-none shadow-xl">
              <h3 className="text-lg font-bold mb-6">Upcoming Stats</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <span className="text-xs text-slate-400">Total Today</span>
                    <span className="font-bold text-xl">{appointments.filter(a => a.status === 'Upcoming').length}</span>
                 </div>
                 <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <span className="text-xs text-slate-400">Consultation Peak</span>
                    <span className="font-bold text-blue-400">11:00 AM</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400">Completed</span>
                    <span className="font-bold text-emerald-400">{appointments.filter(a => a.status === 'Completed').length}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex items-center justify-between bg-slate-50/50">
              <h2 className="text-2xl font-bold">New Appointment</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-8 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Student Name</label>
                <input 
                  required
                  type="text" 
                  value={newApp.student}
                  onChange={(e) => setNewApp({...newApp, student: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl outline-none"
                  placeholder="e.g. Elena Rossi"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Consultation Type</label>
                <select 
                  value={newApp.type}
                  onChange={(e) => setNewApp({...newApp, type: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl outline-none text-sm font-medium"
                >
                  <option value="Visa Consultation">Visa Consultation</option>
                  <option value="University Interview">University Interview</option>
                  <option value="Document Pickup">Document Pickup</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Date</label>
                  <input required type="date" value={newApp.date} onChange={(e) => setNewApp({...newApp, date: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Time</label>
                  <input required type="time" value={newApp.time} onChange={(e) => setNewApp({...newApp, time: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl text-sm" />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-4 bg-[#0f3b7f] text-white rounded-2xl font-bold shadow-lg hover:opacity-90 transition-all mt-4 flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                Confirm Schedule
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
