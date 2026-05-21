import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  GraduationCap, 
  Star, 
  Filter, 
  ChevronRight, 
  Building2, 
  DollarSign, 
  CheckCircle2,
  X,
  ArrowRight,
  Loader2,
  RefreshCw
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function UniversitiesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUniv, setSelectedUniv] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUniversities();
  }, []);

  const fetchUniversities = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8001/api/universities");
      if (!response.ok) throw new Error(`University service returned ${response.status}`);
      const data = await response.json();
      setUniversities(data || []);
    } catch (error) {
      console.error("Error fetching universities:", error);
      toast.error("Failed to load university catalog. Check API Gateway and University Service.");
    } finally {
      setLoading(false);
    }
  };

  const filteredUnivs = universities.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Search Section */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#0f3b7f] to-blue-900 p-10 md:p-16 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white/10 blur-[100px] rounded-full pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-72 h-72 bg-blue-400/20 blur-[80px] rounded-full pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-blue-100 text-sm font-medium"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Discover Your Future Campus</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight"
          >
            Explore Top <span className="text-orange-400">Universities</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-blue-100/80 text-lg md:text-xl max-w-2xl"
          >
            Search through accredited Russian institutions, compare tuition fees, and start your application journey today.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full max-w-2xl relative group pt-4"
          >
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 group-focus-within:text-blue-400 transition-colors z-10" />
            <input 
              type="text" 
              placeholder="Search by name, city, or specialty..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-8 py-5 bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white rounded-3xl shadow-xl border-none outline-none focus:ring-4 focus:ring-blue-500/20 transition-all text-lg placeholder:text-slate-400"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
              <button 
                onClick={fetchUniversities}
                className="hidden sm:flex items-center space-x-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl text-sm font-bold border border-slate-100 dark:border-slate-800 hover:bg-slate-100 transition-colors active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2 min-h-[400px]">
        {loading ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#0f3b7f]" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Live Catalog...</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredUnivs.map((univ, idx) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                key={univ.id}
                className="group glass-card rounded-[2.5rem] overflow-hidden border border-slate-200/50 dark:border-white/5 hover:shadow-2xl transition-all flex flex-col h-full bg-white dark:bg-slate-900/50"
              >
                <div className="relative h-64 overflow-hidden shrink-0 bg-blue-50 flex items-center justify-center">
                  {/* Since we might not have images for new entries, use a nice placeholder */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center">
                     <Building2 className="w-20 h-20 text-blue-200 dark:text-slate-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute top-6 left-6 flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-white text-[10px] font-bold uppercase tracking-wider border border-white/20">
                      PARTNER
                    </span>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center space-x-2 text-orange-400 mb-2">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-bold uppercase tracking-widest">Top Rated</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white line-clamp-2">{univ.name}</h3>
                  </div>
                </div>
                
                <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium">{univ.city}, {univ.country}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400">
                        <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-orange-600 dark:text-orange-400">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium">Public Research</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400">
                      <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-200">
                         Avg Fee: ${univ.ranking_hint || 'Contact for price'}
                      </span>
                    </div>
                    
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-3 italic">
                      "{univ.description || 'No description available for this institution.'}"
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 pt-2">
                    <button 
                      onClick={() => setSelectedUniv(univ)}
                      className="flex-1 px-6 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-[0.98] text-sm"
                    >
                      Details
                    </button>
                    <button 
                      onClick={() => {
                        toast.info(`Starting application for ${univ.name}`);
                        navigate("/application", { state: { universityId: univ.id, universityName: univ.name } });
                      }}
                      className="flex-1 px-6 py-3.5 bg-[#0f3b7f] text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-900 transition-all active:scale-[0.98] flex items-center justify-center space-x-2 text-sm"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            {filteredUnivs.length === 0 && !loading && (
              <div className="col-span-full py-20 text-center opacity-30">
                <Building2 className="w-16 h-16 mx-auto mb-4" />
                <p className="font-bold uppercase tracking-widest">No matching universities found.</p>
              </div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedUniv && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUniv(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedUniv(null)}
                className="absolute top-6 right-6 z-20 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="md:w-1/2 h-64 md:h-auto shrink-0 relative bg-blue-100">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center space-x-2 text-orange-400 mb-2">
                    <Star className="w-5 h-5 fill-current" />
                    <span className="text-lg font-bold uppercase tracking-widest">Partner</span>
                  </div>
                  <h2 className="text-3xl font-bold text-white leading-tight">{selectedUniv.name}</h2>
                </div>
              </div>

              <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto space-y-8">
                <div className="space-y-4">
                  <h3 className="text-xl font-bold">University Profile</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    "{selectedUniv.description || 'No detailed description available.'}"
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <DetailItem icon={<MapPin />} label="Location" value={`${selectedUniv.city}, ${selectedUniv.country}`} />
                  <DetailItem icon={<Building2 />} label="Institution Type" value="Federal Research University" />
                  <DetailItem icon={<DollarSign />} label="Estimated Tuition" value={`$${selectedUniv.ranking_hint}/year` || 'Contact Us'} />
                  <DetailItem icon={<CheckCircle2 />} label="Admission Status" value="Active - Open for Enrollment" />
                </div>

                <div className="pt-4 space-y-4">
                  <button 
                    onClick={() => {
                      toast.info(`Starting application for ${selectedUniv.name}`);
                      navigate("/application", { state: { universityId: selectedUniv.id, universityName: selectedUniv.name } });
                    }}
                    className="w-full px-8 py-5 bg-[#0f3b7f] text-white rounded-[2rem] font-bold shadow-xl shadow-blue-500/30 hover:bg-blue-900 transition-all active:scale-[0.98] flex items-center justify-center space-x-3 text-lg"
                  >
                    <span>Start Application</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <div className="flex items-center space-x-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5">
      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl text-blue-600 shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-sm font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}
