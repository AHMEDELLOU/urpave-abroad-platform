import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Ticket, 
  Search, 
  Filter, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  ChevronRight,
  Send,
  User,
  X
} from "lucide-react";
import { toast } from "sonner";

export default function SupportTickets() {
  const [tickets, setTickets] = useState([
    { id: 1, student: "Ahmed Yilmaz", subject: "Payment Not Reflected", priority: "High", status: "Open", date: "2026-05-14 15:20" },
    { id: 2, student: "Sarah Connor", subject: "Document Translation Query", priority: "Medium", status: "Open", date: "2026-05-14 16:45" },
    { id: 3, student: "Ivan Petrov", subject: "Visa Interview Preparation", priority: "Low", status: "Resolved", date: "2026-05-13 11:00" },
  ]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState("");

  const handleResolve = (id) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'Resolved' } : t));
    toast.success("Ticket marked as resolved.");
    setSelectedTicket(null);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    toast.success(`Reply sent to ${selectedTicket.student}`);
    setReply("");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Support Tickets</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage student inquiries and technical support requests.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white p-1.5 rounded-2xl border border-border shadow-sm">
           <button className="px-4 py-1.5 rounded-xl text-[10px] font-bold bg-[#0f3b7f] text-white">All Tickets</button>
           <button className="px-4 py-1.5 rounded-xl text-[10px] font-bold text-slate-500 hover:bg-slate-50 transition-colors">Unassigned</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
           <div className="glass-card rounded-[2rem] overflow-hidden border border-border shadow-sm bg-white dark:bg-slate-900/50">
              <div className="p-6 border-b border-border bg-slate-50/30">
                 <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search tickets..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-xl text-sm" />
                 </div>
              </div>
              <div className="divide-y divide-border">
                <AnimatePresence>
                  {tickets.map((ticket) => (
                    <motion.div 
                      layout
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      className={`p-6 cursor-pointer transition-all hover:bg-slate-50 group ${selectedTicket?.id === ticket.id ? 'bg-blue-50/50 border-l-4 border-l-[#0f3b7f]' : ''}`}
                    >
                       <div className="flex justify-between items-start">
                          <div className="flex items-start space-x-4">
                             <div className={`p-3 rounded-xl ${ticket.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-[#0f3b7f]'}`}>
                                <Ticket className="w-5 h-5" />
                             </div>
                             <div>
                                <h4 className="font-bold text-sm text-foreground">{ticket.subject}</h4>
                                <div className="flex items-center space-x-3 mt-1.5">
                                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                                      <User className="w-3 h-3 mr-1" /> {ticket.student}
                                   </span>
                                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                                      <Clock className="w-3 h-3 mr-1" /> {ticket.date}
                                   </span>
                                </div>
                             </div>
                          </div>
                          <StatusBadge status={ticket.status} />
                       </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
           </div>
        </div>

        <div className="space-y-6">
           {selectedTicket ? (
             <motion.div 
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className="glass-card rounded-[2rem] p-6 border border-border bg-white shadow-xl h-fit sticky top-6"
             >
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-base">Conversation</h3>
                   <button onClick={() => setSelectedTicket(null)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-4 mb-8">
                   <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">"{selectedTicket.subject} - I've been waiting for my payment verification for 2 days now. Can you please check?"</p>
                   </div>
                </div>
                <form onSubmit={handleSendReply} className="space-y-4">
                   <textarea 
                     rows={4}
                     value={reply}
                     onChange={(e) => setReply(e.target.value)}
                     className="w-full p-4 bg-slate-50 border border-border rounded-2xl outline-none text-xs focus:ring-2 focus:ring-[#0f3b7f]/20 resize-none"
                     placeholder="Type your official response..."
                   />
                   <div className="flex space-x-2">
                      <button type="submit" className="flex-1 py-3 bg-[#0f3b7f] text-white rounded-xl text-xs font-bold shadow-lg hover:opacity-90 transition-all flex items-center justify-center">
                         <Send className="w-4 h-4 mr-2" /> Send Reply
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleResolve(selectedTicket.id)}
                        className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors"
                      >
                         <CheckCircle className="w-5 h-5" />
                      </button>
                   </div>
                </form>
             </motion.div>
           ) : (
             <div className="glass-card rounded-[2rem] p-8 border border-dashed border-slate-300 bg-slate-50/50 text-center space-y-3">
                <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select a ticket to respond</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const color = status === 'Open' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100';
  return (
    <span className={`px-2 py-1 rounded-full text-[9px] font-bold border uppercase tracking-wider ${color}`}>
      {status}
    </span>
  );
}
