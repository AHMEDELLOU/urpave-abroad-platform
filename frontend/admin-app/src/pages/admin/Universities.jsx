import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, 
  Search, 
  Filter, 
  MapPin, 
  Users, 
  GraduationCap, 
  MoreHorizontal, 
  Plus,
  ExternalLink,
  Star,
  Trash2,
  X,
  Camera,
  UploadCloud,
  DollarSign,
  Info,
  Loader2,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../../api/adminApi";

export default function Universities() {
  const [univs, setUnivs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUniv, setNewUniv] = useState({ 
    name: "", 
    city: "", 
    logo: null, 
    logoPreview: null,
    avgFee: "",
    description: "",
    website_url: ""
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    setRefreshing(true);
    try {
      const response = await adminApi.universities.getAll();
      if (response.success) {
        setUnivs(response.data);
      } else {
        throw new Error("Failed to fetch");
      }
    } catch (error) {
      console.error("Error fetching universities:", error);
      toast.error("Failed to fetch universities from live database.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filtered = univs.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (confirm("Remove this university from database? This will be reflected in the student portal immediately.")) {
      try {
        const response = await adminApi.universities.delete(id);
        if (response.success) {
          setUnivs(prev => prev.filter(u => u.id !== id));
          toast.success("University removed from global registry.");
        }
      } catch (error) {
        toast.error("Failed to delete university.");
      }
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewUniv({ ...newUniv, logo: file, logoPreview: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: newUniv.name,
        city: newUniv.city,
        country: "Russia",
        description: newUniv.description,
        website_url: newUniv.website_url,
        is_partner: true,
        ranking_hint: parseInt(newUniv.avgFee) || 0
      };

      const response = await adminApi.universities.create(payload);

      if (response.success) {
        setUnivs([response.data, ...univs]);
        setShowAddModal(false);
        setNewUniv({ name: "", city: "", logo: null, logoPreview: null, avgFee: "", description: "", website_url: "" });
        toast.success("University published! Students can now see it in their portal.");
      }
    } catch (error) {
      toast.error("Failed to publish university.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-widest border border-emerald-100">Live Database</span>
            {refreshing && <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">University Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Control the catalog visible to all students.</p>
        </div>
        <div className="flex items-center space-x-3">
           <button 
            onClick={fetchUniversities}
            className="p-2.5 bg-white border border-border rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw className={`w-5 h-5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>Post University</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-border">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search partners by name or city..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 transition-all font-medium"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[400px]">
        {loading && !refreshing ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 space-y-4">
             <Loader2 className="w-10 h-10 animate-spin text-[#0f3b7f]" />
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fetching Catalog Data...</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((univ) => (
              <motion.div
                layout
                key={univ.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card group p-6 rounded-[2.5rem] border border-border bg-white dark:bg-slate-900/50 hover:shadow-xl transition-all relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-[#0f3b7f] font-bold text-xl shadow-sm border border-blue-100 overflow-hidden">
                    {univ.logo_url ? (
                      <img src={univ.logo_url} className="w-full h-full object-cover" />
                    ) : (
                      univ.name.charAt(0)
                    )}
                  </div>
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleDelete(univ.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                    <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl"><MoreHorizontal className="w-4 h-4" /></button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-1">{univ.name}</h3>
                <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                  <MapPin className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
                  {univ.city}, {univ.country}
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed mb-6 h-12 italic">
                  "{univ.description || 'No description provided.'}"
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      <DollarSign className="w-3 h-3 mr-1 text-emerald-500" />
                      Tuition/Ranking
                    </div>
                    <div className="font-bold text-xs text-emerald-600">${univ.ranking_hint || 'N/A'}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      <ExternalLink className="w-3 h-3 mr-1 text-blue-500" />
                      Website
                    </div>
                    <div className="font-bold text-[9px] truncate text-blue-600">{univ.website_url || 'N/A'}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center space-x-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-bold">Partner</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">ID: {univ.id.slice(0, 8)}</span>
                </div>
              </motion.div>
            ))}
            {filtered.length === 0 && !loading && (
               <div className="col-span-full py-20 text-center opacity-30">
                  <Building2 className="w-16 h-16 mx-auto mb-4" />
                  <p className="font-bold uppercase tracking-widest">No universities found in registry.</p>
               </div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Add University Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex items-center justify-between bg-slate-50/50">
              <h2 className="text-2xl font-bold">Post New University</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-200 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdd} className="p-8 space-y-6">
              {/* Image Upload Section */}
              <div className="flex flex-col items-center justify-center space-y-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative group cursor-pointer"
                >
                  <div className="w-24 h-24 rounded-[2rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group-hover:bg-slate-100 transition-all">
                    {newUniv.logoPreview ? (
                      <img src={newUniv.logoPreview} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-slate-400">
                        <UploadCloud className="w-8 h-8 mb-1" />
                        <span className="text-[8px] font-bold uppercase tracking-widest">Upload Logo</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-2 bg-[#0f3b7f] text-white rounded-xl shadow-lg border-2 border-white group-hover:scale-110 transition-transform">
                    <Camera className="w-3.5 h-3.5" />
                  </div>
                </div>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageChange} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">University Name</label>
                  <input required type="text" value={newUniv.name} onChange={(e) => setNewUniv({...newUniv, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 font-medium" placeholder="Moscow State University" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">City</label>
                  <input required type="text" value={newUniv.city} onChange={(e) => setNewUniv({...newUniv, city: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 font-medium" placeholder="Moscow" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Website URL</label>
                  <input type="text" value={newUniv.website_url} onChange={(e) => setNewUniv({...newUniv, website_url: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 font-medium" placeholder="https://..." />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Avg Tuition ($)</label>
                  <input required type="number" value={newUniv.avgFee} onChange={(e) => setNewUniv({...newUniv, avgFee: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl outline-none" placeholder="e.g. 6500" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Public Description</label>
                <textarea 
                  required
                  rows={4}
                  value={newUniv.description}
                  onChange={(e) => setNewUniv({...newUniv, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 resize-none text-sm"
                  placeholder="Official description to be displayed on the student portal..."
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-5 bg-[#0f3b7f] text-white rounded-[2rem] font-bold shadow-xl shadow-blue-500/20 hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Publish to Student Portal"}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
