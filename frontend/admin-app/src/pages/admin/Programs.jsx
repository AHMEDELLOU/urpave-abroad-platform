import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BookOpen, 
  Search, 
  Plus, 
  Cpu, 
  Stethoscope, 
  Briefcase, 
  Globe, 
  Filter,
  Layers,
  ArrowRight,
  Trash2,
  X,
  Loader2,
  RefreshCw,
  Building2
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../../api/adminApi";

export default function Programs() {
  const [progs, setProgs] = useState([]);
  const [univs, setUnivs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProg, setNewProg] = useState({ 
    title: "", 
    field_of_study: "Technology", 
    university_id: "", 
    tuition_amount_cents: "",
    degree_level: "Bachelor's Degree"
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [progRes, univRes] = await Promise.all([
        adminApi.programs.getAll(),
        adminApi.universities.getAll()
      ]);
      
      if (progRes.success) setProgs(progRes.data);
      if (univRes.success) setUnivs(univRes.data);
    } catch (error) {
      toast.error("Failed to sync program catalog.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filtered = progs.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.universities?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (confirm("Delete this program? This will be reflected in student searches immediately.")) {
      try {
        await adminApi.programs.delete(id);
        setProgs(prev => prev.filter(p => p.id !== id));
        toast.success("Program removed.");
      } catch (error) {
        toast.error("Failed to delete program.");
      }
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: newProg.title,
        university_id: newProg.university_id,
        field_of_study: newProg.field_of_study,
        degree_level: newProg.degree_level,
        tuition_amount_cents: parseInt(newProg.tuition_amount_cents) * 100, // Store as cents
        tuition_currency: 'USD',
        is_active: true
      };

      const response = await adminApi.programs.create(payload);
      if (response.success) {
        // Re-fetch to get the university join correctly
        fetchData();
        setShowAddModal(false);
        setNewProg({ title: "", field_of_study: "Technology", university_id: "", tuition_amount_cents: "", degree_level: "Bachelor's Degree" });
        toast.success("Program launched and live in student portal.");
      }
    } catch (error) {
      toast.error("Failed to create program.");
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (cat) => {
    switch(cat) {
      case 'Medicine': return <Stethoscope className="w-5 h-5" />;
      case 'Technology': return <Cpu className="w-5 h-5" />;
      case 'Business': return <Briefcase className="w-5 h-5" />;
      case 'Engineering': return <Layers className="w-5 h-5" />;
      default: return <Globe className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded uppercase tracking-widest border border-orange-100">Live Catalog</span>
            {refreshing && <Loader2 className="w-3 h-3 animate-spin text-orange-600" />}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Academic Programs</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Control courses, durations, and pricing globally.</p>
        </div>
        <div className="flex items-center space-x-3">
           <button 
            onClick={fetchData}
            className="p-2.5 bg-white border border-border rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw className={`w-5 h-5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#f3811f] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:opacity-90 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>New Program</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-border">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search by program name or university..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium shadow-sm"
          />
        </div>
      </div>

      <div className="glass-card rounded-[2.5rem] border border-border overflow-hidden bg-white dark:bg-slate-900/50 shadow-xl min-h-[400px]">
        {loading && !refreshing ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-4">
             <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Program Registry...</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] text-slate-400 bg-slate-50/50 border-b border-border uppercase tracking-[0.2em] font-black">
              <tr>
                <th className="px-8 py-5">Academic Pathway</th>
                <th className="px-8 py-5">University</th>
                <th className="px-8 py-5 text-center">Level</th>
                <th className="px-8 py-5">Tuition</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <AnimatePresence>
                {filtered.map((prog, idx) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={prog.id} 
                    className="hover:bg-orange-50/30 transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100">
                          {getIcon(prog.field_of_study)}
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-base tracking-tight">{prog.title}</div>
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{prog.field_of_study}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-600">
                       <div className="flex items-center">
                          <Building2 className="w-3.5 h-3.5 mr-2 text-slate-300" />
                          {prog.universities?.name}
                       </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg uppercase tracking-widest border border-blue-100">{prog.degree_level}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-bold text-[#0f3b7f] text-base">${prog.tuition_amount_cents / 100}/yr</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleDelete(prog.id)}
                          className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2.5 text-slate-400 hover:text-[#0f3b7f] hover:bg-blue-50 rounded-xl transition-all">
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && !loading && (
                 <tr>
                    <td colSpan="5" className="px-8 py-20 text-center opacity-30">
                       <BookOpen className="w-16 h-16 mx-auto mb-4" />
                       <p className="font-bold uppercase tracking-widest">No programs found for this search.</p>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Program Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex items-center justify-between bg-slate-50/50">
               <div>
                  <h2 className="text-2xl font-bold">New Academic Program</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Live Database Deployment</p>
               </div>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-8 space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Program Title</label>
                <input 
                  required
                  type="text" 
                  value={newProg.title}
                  onChange={(e) => setNewProg({...newProg, title: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 font-bold text-slate-700"
                  placeholder="e.g. Master of Data Science"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Study Field</label>
                  <select 
                    value={newProg.field_of_study}
                    onChange={(e) => setNewProg({...newProg, field_of_study: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 font-bold text-slate-700"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Medicine">Medicine</option>
                    <option value="Business">Business</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Language">Language</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Degree Level</label>
                  <select 
                    value={newProg.degree_level}
                    onChange={(e) => setNewProg({...newProg, degree_level: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 font-bold text-slate-700"
                  >
                    <option>Bachelor's Degree</option>
                    <option>Master's Degree</option>
                    <option>PhD</option>
                    <option>Language Prep</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Partner University</label>
                  <select 
                    required
                    value={newProg.university_id}
                    onChange={(e) => setNewProg({...newProg, university_id: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 font-bold text-slate-700"
                  >
                    <option value="">Select University</option>
                    {univs.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tuition ($) per year</label>
                  <input 
                    required
                    type="number" 
                    value={newProg.tuition_amount_cents}
                    onChange={(e) => setNewProg({...newProg, tuition_amount_cents: e.target.value})}
                    className="w-full px-5 py-4 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 font-bold text-slate-700"
                    placeholder="e.g. 5200"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-5 bg-[#f3811f] text-white rounded-[2rem] font-bold shadow-xl shadow-orange-500/20 hover:opacity-90 transition-all mt-4 flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Deploy to Live Portal"}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
