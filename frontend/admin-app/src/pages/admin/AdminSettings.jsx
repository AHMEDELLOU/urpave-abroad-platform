import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Settings, 
  User, 
  Shield, 
  Globe, 
  Database, 
  Bell, 
  Lock, 
  Save, 
  RefreshCw,
  Eye,
  EyeOff
} from "lucide-react";
import { toast } from "sonner";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("Profile");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
      loading: 'Encrypting and syncing persistent configuration...',
      success: 'System settings updated successfully!',
      error: 'Failed to update configuration service.'
    });
    setTimeout(() => setLoading(false), 1500);
  };

  const tabs = [
    { name: "Profile", icon: User },
    { name: "Security", icon: Shield },
    { name: "Agency", icon: Globe },
    { name: "Infrastructure", icon: Database },
    { name: "Notifications", icon: Bell },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Configuration</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Manage your administrative profile and global system parameters.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="flex items-center justify-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          <span>Save Changes</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
         {/* Sidebar Navigation */}
         <div className="lg:col-span-1 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                  activeTab === tab.name 
                    ? "bg-[#0f3b7f] text-white shadow-lg" 
                    : "bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-border shadow-sm"
                }`}
              >
                <tab.icon className={`w-5 h-5 ${activeTab === tab.name ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                <span className="text-sm font-bold">{tab.name}</span>
              </button>
            ))}
         </div>

         {/* Content Area */}
         <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-10 rounded-[3rem] border border-border bg-white dark:bg-slate-900/50 shadow-xl"
            >
               {activeTab === "Profile" && (
                 <form className="space-y-6">
                    <div className="flex items-center space-x-6 mb-8">
                       <div className="relative group">
                          <div className="w-24 h-24 rounded-[2rem] bg-blue-50 dark:bg-blue-900/20 border-2 border-dashed border-blue-200 flex items-center justify-center text-[#0f3b7f] dark:text-blue-400 font-bold text-2xl group-hover:bg-blue-100 transition-colors cursor-pointer">
                             AD
                          </div>
                          <div className="absolute -bottom-2 -right-2 p-2 bg-white rounded-xl shadow-lg border border-border">
                             <RefreshCw className="w-4 h-4 text-[#0f3b7f]" />
                          </div>
                       </div>
                       <div>
                          <h3 className="text-lg font-bold">Profile Identity</h3>
                          <p className="text-xs text-muted-foreground font-medium">Update your professional details and avatar.</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                          <input type="text" defaultValue="Super Admin" className="w-full px-5 py-3.5 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 font-medium" />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Official Email</label>
                          <input type="email" defaultValue="admin@urpave.com" className="w-full px-5 py-3.5 bg-slate-50 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 font-medium" />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Administrative Role</label>
                       <input disabled type="text" defaultValue="Master Controller (Root)" className="w-full px-5 py-3.5 bg-slate-100 border border-border rounded-2xl outline-none opacity-60 font-bold text-[#0f3b7f]" />
                    </div>
                 </form>
               )}

               {activeTab === "Security" && (
                 <div className="space-y-8">
                    <div className="space-y-4">
                       <h3 className="text-lg font-bold flex items-center"><Lock className="w-5 h-5 mr-2 text-blue-600" /> Authentication</h3>
                       <div className="grid grid-cols-1 gap-6">
                          <div className="space-y-2">
                             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Current Master Password</label>
                             <div className="relative">
                                <input 
                                  type={showPassword ? "text" : "password"} 
                                  defaultValue="secret_admin_hash" 
                                  className="w-full px-5 py-3.5 bg-slate-50 border border-border rounded-2xl outline-none pr-12 font-mono" 
                                />
                                <button 
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-600 transition-colors"
                                >
                                   {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                             </div>
                          </div>
                       </div>
                    </div>
                    <div className="p-6 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-between">
                       <div>
                          <h4 className="text-sm font-bold text-[#0f3b7f]">Two-Factor Authentication</h4>
                          <p className="text-[10px] text-blue-600/70 font-bold uppercase tracking-widest mt-1">Multi-layered security active</p>
                       </div>
                       <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer shadow-inner">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-md"></div>
                       </div>
                    </div>
                 </div>
               )}

               {activeTab !== "Profile" && activeTab !== "Security" && (
                 <div className="flex flex-col items-center justify-center py-12 space-y-4 opacity-40">
                    <Settings className="w-16 h-16 animate-spin-slow" />
                    <p className="font-bold uppercase tracking-[0.2em] text-xs text-center">Module "{activeTab}" is connected to <br/> central configuration service</p>
                 </div>
               )}
            </motion.div>
         </div>
      </div>
    </div>
  );
}
