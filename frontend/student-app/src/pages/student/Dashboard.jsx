import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  FileText,
  Sparkles,
  Calendar,
  CreditCard,
  RefreshCw
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const progressData = [
  { name: 'Jan', value: 20 },
  { name: 'Feb', value: 30 },
  { name: 'Mar', value: 55 },
  { name: 'Apr', value: 85 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState(null);

  useEffect(() => {
    if (user) {
      fetchApplicationStatus();
    }
  }, [user]);

  const fetchApplicationStatus = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";
      const response = await fetch(`${API_URL}/api/student/applications/me`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch applications");
      const apps = await response.json();
      if (apps && apps.length > 0) {
        const latest = apps[apps.length - 1];
        
        // Map backend application to dashboard format
        let mappedStatus = "submitted";
        const backendStatus = (latest.status || "").toLowerCase();
        if (backendStatus === "approved") mappedStatus = "approved";
        else if (backendStatus === "reviewing") mappedStatus = "under_review";
        else if (backendStatus === "rejected") mappedStatus = "rejected";
        
        const mappedApp = {
          id: latest.id,
          status: mappedStatus,
          submitted_at: latest.created_at ? new Date(latest.created_at * 1000).toISOString() : new Date().toISOString(),
          study_preferences: {
            universityName: latest.university,
            fieldOfStudy: latest.program || "General"
          }
        };
        setApplication(mappedApp);
      } else {
        setApplication(null);
      }
    } catch (error) {
      console.error("Error fetching application status:", error);
      toast.error("Failed to sync status.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'approved':
        return { text: "Accepted", color: "text-emerald-500", bg: "bg-emerald-50", label: "Enrollment Ready" };
      case 'submitted':
        return { text: "Pending Review", color: "text-amber-500", bg: "bg-amber-50", label: "Awaiting Admin" };
      case 'under_review':
        return { text: "Reviewing", color: "text-blue-500", bg: "bg-blue-50", label: "In Progress" };
      case 'rejected':
        return { text: "Rejected", color: "text-red-500", bg: "bg-red-50", label: "Action Required" };
      default:
        return { text: "No Active App", color: "text-slate-400", bg: "bg-slate-50", label: "Start Today" };
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0f3b7f] p-8 sm:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-blue-400/20 blur-2xl rounded-full pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Welcome back, {user?.full_name?.split(' ')[0] || 'Student'}! 👋</h1>
            <p className="text-blue-100 text-lg">
              {application 
                ? `Your application for ${application.study_preferences?.universityName} is currently ${getStatusDisplay(application.status).text.toLowerCase()}.`
                : "Explore top universities and start your journey to study in Russia today."
              }
            </p>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() => navigate("/universities")}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-2xl shadow-sm text-sm font-bold transition-all hover:scale-105 active:scale-95"
            >
              Explore Universities
            </button>
            <button
              onClick={() => navigate("/application")}
              className="px-6 py-3 bg-white text-blue-700 hover:bg-blue-50 rounded-2xl shadow-xl shadow-black/10 text-sm font-bold transition-all hover:scale-105 active:scale-95 flex items-center"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {application ? "View Status" : "Start Application"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<CheckCircle2 className={application ? getStatusDisplay(application.status).color : "text-slate-400"} />}
          label="Application Status"
          value={loading ? "..." : (application ? getStatusDisplay(application.status).text : "No Active App")}
          sub={application ? `Last updated ${new Date(application.submitted_at).toLocaleDateString()}` : "Get started today"}
          trend={application ? "Live" : null}
          trendUp
          onClick={() => navigate("/application")}
        />
        <StatCard
          icon={<AlertCircle className="text-amber-500" />}
          label="Required Actions"
          value={loading ? "..." : (application?.status === 'rejected' ? "1" : "0")}
          sub="Items needing attention"
          action="View All"
          onClick={() => navigate("/checklist")}
        />
        <StatCard
          icon={<Calendar className="text-purple-500" />}
          label="Appointments"
          value="None"
          sub="No upcoming sessions"
          onClick={() => navigate("/appointments")}
        />
        <StatCard
          icon={<CreditCard className="text-blue-500" />}
          label="Payments"
          value="$0.00"
          sub="Balance outstanding"
          onClick={() => navigate("/payments")}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-[2.5rem] p-8 bg-white dark:bg-slate-900 shadow-xl border border-border">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold">Progress Velocity</h2>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Global Application Benchmarks</p>
              </div>
              <button onClick={fetchApplicationStatus} className="p-2 hover:bg-slate-50 rounded-xl transition-all">
                <RefreshCw className={`w-5 h-5 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="h-72 min-h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={progressData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', background: '#0f172a', color: '#fff' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] p-8 bg-white dark:bg-slate-900 shadow-xl border border-border">
            <h2 className="text-xl font-bold mb-6">Pipeline Activity</h2>
            <div className="space-y-4">
              {!application ? (
                <TaskItem
                  title="Complete Enrollment Profile"
                  deadline="Now"
                  status="urgent"
                  onClick={() => navigate("/application")}
                />
              ) : (
                <div className="p-6 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-blue-900">{getStatusDisplay(application.status).label}</p>
                      <p className="text-xs text-blue-700">Tracking: {application.study_preferences?.universityName}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">LIVE SYNC</span>
                </div>
              )}
              <TaskItem
                title="Browse Study Pathways"
                deadline="Open"
                status="pending"
                onClick={() => navigate("/study-options")}
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2.5rem] p-8 bg-[#0f3b7f] text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
            <div className="flex items-center space-x-2 mb-6">
              <Sparkles className="w-6 h-6 text-orange-400" />
              <h3 className="font-bold text-xl">Urpave AI</h3>
            </div>
            <p className="text-blue-100 text-sm leading-relaxed mb-8 font-medium">
              Your profile is {application ? "strong and under review" : "awaiting initialization"}. 
              Russia offers world-class education in {application?.study_preferences?.fieldOfStudy || "Medicine and Engineering"}.
            </p>
            <button
              onClick={() => navigate("/ai-assistant")}
              className="w-full py-4 bg-white text-[#0f3b7f] rounded-2xl font-bold text-sm hover:bg-blue-50 transition-all shadow-lg active:scale-95"
            >
              Ask AI Assistant
            </button>
          </div>

          <div className="glass-card rounded-[2.5rem] p-8 border border-border shadow-xl">
            <h2 className="text-lg font-bold mb-6">Recent Events</h2>
            <div className="space-y-6">
              {application && (
                <ActivityItem
                  title="Application Filed"
                  desc={application.study_preferences?.universityName}
                  time={new Date(application.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                />
              )}
              <ActivityItem
                title="Portal Access"
                desc="Account successfully verified"
                time="Today"
                icon={<Clock className="w-4 h-4 text-blue-500" />}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, trend, trendUp, action, onClick }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="glass-card p-6 rounded-[2rem] flex flex-col justify-between group cursor-pointer border border-border bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition-all"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-inner">
          {icon}
        </div>
        {trend && (
          <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border", trendUp ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-600 border-red-100")}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{label}</p>
        <h3 className="text-2xl font-black text-foreground tracking-tight">{value}</h3>
        <div className="flex items-center justify-between mt-3">
          <p className="text-[10px] font-bold text-slate-400">{sub}</p>
          {action && (
            <span className="text-[10px] font-black text-blue-600 flex items-center uppercase tracking-widest">
              {action} <ChevronRight className="w-3 h-3 ml-1" />
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TaskItem({ title, deadline, status, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-5 rounded-[2rem] hover:bg-slate-50 transition-all border border-slate-100 cursor-pointer group text-left shadow-sm"
    >
      <div className="flex items-center space-x-4">
        <div className={cn("w-3 h-3 rounded-full", status === 'urgent' ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-amber-400")} />
        <div>
          <p className="font-bold text-foreground group-hover:text-blue-600 transition-colors">{title}</p>
          <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            <Clock className="w-3 h-3 mr-1.5" /> {deadline}
          </div>
        </div>
      </div>
      <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
        <ChevronRight className="w-5 h-5" />
      </div>
    </button>
  );
}

function ActivityItem({ title, desc, time, icon }) {
  return (
    <div className="flex items-start space-x-4">
      <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center shadow-sm shrink-0 mt-1">
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm">{title}</h4>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{time}</span>
        </div>
        <p className="text-xs text-slate-500 font-medium mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
