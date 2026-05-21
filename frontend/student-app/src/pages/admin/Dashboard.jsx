import { motion } from "framer-motion";
import { Users, FileCheck, Building, Activity, TrendingUp, AlertCircle, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const applicationData = [
  { name: 'Jan', total: 400, accepted: 240 },
  { name: 'Feb', total: 300, accepted: 139 },
  { name: 'Mar', total: 200, accepted: 980 },
  { name: 'Apr', total: 278, accepted: 390 },
  { name: 'May', total: 189, accepted: 480 },
  { name: 'Jun', total: 239, accepted: 380 },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">System Overview</h1>
          <p className="text-muted-foreground mt-1">Urpave Operations Command Center.</p>
        </div>
        <div className="flex items-center space-x-3">
          <span className="flex items-center text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            System Healthy
          </span>
          <button className="px-4 py-2 bg-foreground text-background rounded-xl text-sm font-medium transition-transform active:scale-95 shadow-lg">
            Download Report
          </button>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Students" value="12,450" change="+12.5%" icon={<Users className="w-5 h-5" />} trend="up" />
        <KPICard title="Pending Reviews" value="342" change="-4.2%" icon={<FileCheck className="w-5 h-5" />} trend="down" />
        <KPICard title="Partner Universities" value="84" change="+2" icon={<Building className="w-5 h-5" />} trend="up" />
        <KPICard title="Kafka Events/sec" value="4,201" change="Normal" icon={<Activity className="w-5 h-5" />} trend="neutral" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-semibold">Application Volume</h2>
              <p className="text-sm text-muted-foreground">Total vs Accepted over time</p>
            </div>
            <select className="bg-slate-50 dark:bg-slate-800 border-none text-sm font-medium rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500/50">
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={applicationData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAccepted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#64748b" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={2} />
                <Area type="monotone" dataKey="accepted" stroke="#2563eb" fillOpacity={1} fill="url(#colorAccepted)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Queue & Alerts */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 border-t-4 border-t-amber-500">
            <h2 className="text-lg font-semibold flex items-center">
              <AlertCircle className="w-5 h-5 text-amber-500 mr-2" /> Action Required
            </h2>
            <div className="mt-4 space-y-3">
              <AlertItem title="API Gateway Latency Spike" time="10 mins ago" severity="high" />
              <AlertItem title="50 Unassigned Support Tickets" time="1 hour ago" severity="medium" />
              <AlertItem title="Database Backup Complete" time="3 hours ago" severity="low" />
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-xl">
            <h2 className="text-lg font-semibold mb-4 text-slate-100">AI Conversion Insights</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-slate-400 text-sm">Predicted Conversion</p>
                  <p className="text-2xl font-bold text-white mt-1">24.8%</p>
                </div>
                <div className="h-10 w-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{v:2},{v:5},{v:3},{v:7},{v:8}]}>
                      <Bar dataKey="v" fill="#3b82f6" radius={[2,2,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-700/50">
                Machine learning models suggest a 5% increase in conversion if document verification times are reduced by 2 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Student Table Preview */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-lg font-semibold">Recent Registrations</h2>
          <button className="text-sm text-blue-600 font-medium hover:underline flex items-center">
            View All <ArrowUpRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-slate-50/50 dark:bg-slate-900/50">
              <tr>
                <th className="px-6 py-4 font-medium">Student</th>
                <th className="px-6 py-4 font-medium">Target Country</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">AI Score</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { name: "Ahmed Yilmaz", email: "ahmed@example.com", country: "Germany", status: "Reviewing", score: "92/100" },
                { name: "Sarah Connor", email: "sarah@example.com", country: "UK", status: "Missing Docs", score: "78/100" },
                { name: "Ivan Petrov", email: "ivan@example.com", country: "Canada", status: "Accepted", score: "95/100" },
              ].map((student, i) => (
                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground">{student.name}</div>
                    <div className="text-muted-foreground text-xs">{student.email}</div>
                  </td>
                  <td className="px-6 py-4">{student.country}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      student.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                      student.status === 'Reviewing' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                      'bg-amber-100 text-amber-700 border-amber-200'
                    }`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">{student.score}</td>
                  <td className="px-6 py-4">
                    <button className="text-blue-600 hover:text-blue-800 font-medium">Review</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, change, icon, trend }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="glass-card p-5 rounded-2xl group">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-full border flex items-center ${
          trend === 'up' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800/50' : 
          trend === 'down' ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:border-red-800/50' : 
          'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
        }`}>
          {trend === 'up' && <TrendingUp className="w-3 h-3 mr-1" />}
          {change}
        </span>
      </div>
      <p className="text-sm text-muted-foreground font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-foreground">{value}</h3>
    </motion.div>
  );
}

function AlertItem({ title, time, severity }) {
  return (
    <div className="flex items-start space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer border border-transparent hover:border-border">
      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
        severity === 'high' ? 'bg-red-500' : 
        severity === 'medium' ? 'bg-amber-500' : 'bg-blue-500'
      }`} />
      <div>
        <h4 className="text-sm font-medium text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground mt-0.5">{time}</p>
      </div>
    </div>
  );
}
