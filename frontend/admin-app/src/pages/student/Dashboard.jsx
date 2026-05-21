import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  FileText, 
  Sparkles,
  Calendar,
  CreditCard
} from "lucide-react";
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
  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 sm:p-10 text-white shadow-xl shadow-blue-500/20">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-indigo-400/20 blur-2xl rounded-full pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Welcome back, Student! 👋</h1>
            <p className="text-blue-100 text-lg">You are 85% of the way to completing your application for Germany. Let's finish up the final steps.</p>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button className="px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-xl shadow-sm text-sm font-semibold transition-all hover:scale-105 active:scale-95">
              View Application
            </button>
            <button className="px-5 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl shadow-lg shadow-black/10 text-sm font-semibold transition-all hover:scale-105 active:scale-95 flex items-center">
              <Sparkles className="w-4 h-4 mr-1.5" /> Continue Setup
            </button>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<CheckCircle2 className="text-emerald-500" />}
          label="Application Progress"
          value="85%"
          sub="Step 4 of 5 completed"
          trend="+15% this week"
          trendUp
        />
        <StatCard 
          icon={<AlertCircle className="text-amber-500" />}
          label="Missing Documents"
          value="2"
          sub="Passport, Motivation Letter"
          action="Upload now"
        />
        <StatCard 
          icon={<Calendar className="text-purple-500" />}
          label="Next Appointment"
          value="Oct 24"
          sub="10:00 AM - Visa Interview prep"
        />
        <StatCard 
          icon={<CreditCard className="text-blue-500" />}
          label="Payment Status"
          value="$1,200"
          sub="Next installment due Nov 1"
          action="Pay now"
        />
      </div>

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap items-center gap-3 mt-2">
        <span className="text-sm font-semibold text-muted-foreground mr-2">Quick Actions:</span>
        <QuickActionButton icon={<FileText className="w-4 h-4" />} label="Upload Document" />
        <QuickActionButton icon={<Calendar className="w-4 h-4" />} label="Book Appointment" />
        <QuickActionButton icon={<CreditCard className="w-4 h-4" />} label="Make Payment" />
        <QuickActionButton icon={<CheckCircle2 className="w-4 h-4" />} label="View Checklist" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart Section */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Application Journey</h2>
              <button className="text-sm text-blue-600 font-medium hover:underline">View Timeline</button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={progressData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upcoming Tasks */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Upcoming Tasks</h2>
            <div className="space-y-4">
              <TaskItem 
                title="Upload High School Diploma"
                deadline="Today"
                status="urgent"
              />
              <TaskItem 
                title="Pay University Application Fee"
                deadline="Tomorrow"
                status="pending"
              />
              <TaskItem 
                title="Book Visa Appointment"
                deadline="In 3 days"
                status="pending"
              />
            </div>
          </div>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* AI Insights Card */}
          <div className="rounded-2xl p-6 bg-gradient-to-br from-indigo-600 to-blue-700 text-white relative overflow-hidden shadow-lg shadow-indigo-500/20">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
            <div className="flex items-center space-x-2 mb-4">
              <Sparkles className="w-5 h-5 text-indigo-200" />
              <h3 className="font-semibold text-lg">AI Insights</h3>
            </div>
            <p className="text-indigo-100 text-sm leading-relaxed mb-4">
              Your profile is exceptionally strong for <strong>Technical University of Munich</strong>. 
              We recommend submitting your motivation letter by Friday to catch the early admission wave.
            </p>
            <button className="w-full py-2 bg-white text-indigo-700 rounded-xl font-medium text-sm hover:bg-indigo-50 transition-colors shadow-sm">
              Review Suggestion
            </button>
          </div>

          {/* Recent Activity */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
            <div className="space-y-5 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-800 before:to-transparent">
              <ActivityItem 
                title="Document Accepted"
                desc="Your Passport was verified."
                time="2h ago"
                icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              />
              <ActivityItem 
                title="Application Sent"
                desc="Sent to Technical University."
                time="1d ago"
                icon={<FileText className="w-4 h-4 text-blue-500" />}
              />
              <ActivityItem 
                title="Payment Received"
                desc="Installment 1 of 3."
                time="2d ago"
                icon={<CreditCard className="w-4 h-4 text-purple-500" />}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, trend, trendUp, action }) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="glass-card p-5 rounded-2xl flex flex-col justify-between group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        {trend && (
          <span className={cn("text-xs font-medium px-2 py-1 rounded-full", trendUp ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400")}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-medium mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">{sub}</p>
          {action && (
            <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center">
              {action} <ChevronRight className="w-3 h-3 ml-0.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TaskItem({ title, deadline, status }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-border cursor-pointer group">
      <div className="flex items-center space-x-3">
        <div className={cn("w-2 h-2 rounded-full", status === 'urgent' ? "bg-red-500" : "bg-amber-400")} />
        <div>
          <p className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors">{title}</p>
          <div className="flex items-center text-xs text-muted-foreground mt-0.5">
            <Clock className="w-3 h-3 mr-1" /> {deadline}
          </div>
        </div>
      </div>
      <button className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-muted-foreground group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function ActivityItem({ title, desc, time, icon }) {
  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
        {icon}
      </div>
      <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-xl border border-border bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-semibold text-sm">{title}</h4>
          <span className="text-xs text-muted-foreground">{time}</span>
        </div>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function QuickActionButton({ icon, label }) {
  return (
    <button className="flex items-center space-x-2 px-4 py-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-700/60 rounded-full shadow-sm text-sm font-medium hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 dark:hover:border-blue-800/50 transition-all hover:scale-105 active:scale-95">
      {icon}
      <span>{label}</span>
    </button>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
