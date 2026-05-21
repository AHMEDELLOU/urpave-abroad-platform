import { motion } from "framer-motion";
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  FileText, 
  Send, 
  ShieldCheck, 
  Plane,
  ArrowRight,
  Info
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const steps = [
  { id: 1, title: "Registration", status: "completed", date: "Oct 12, 2026", icon: <FileText />, desc: "Profile created and email verified." },
  { id: 2, title: "Document Submission", status: "completed", date: "Oct 15, 2026", icon: <Send />, desc: "Passport and transcripts uploaded." },
  { id: 3, title: "Agency Review", status: "completed", date: "Oct 18, 2026", icon: <ShieldCheck />, desc: "Documents verified by our team." },
  { id: 4, title: "University Application", status: "current", date: "In Progress", icon: <Send />, desc: "Applying to Lomonosov Moscow State University." },
  { id: 5, title: "Visa Processing", status: "pending", date: "TBD", icon: <ShieldCheck />, desc: "Preparation of visa invitation letters." },
  { id: 6, title: "Arrival Support", status: "pending", date: "TBD", icon: <Plane />, desc: "Airport pickup and hostel check-in." },
];

export default function StatusTracker() {
  const navigate = useNavigate();
  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Status</h1>
          <p className="text-muted-foreground mt-1">Track your journey from application to arrival.</p>
        </div>
        <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-100 dark:border-blue-800">
          <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-bold text-blue-700 dark:text-blue-300 italic">Estimated Arrival: Sep 2027</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-8 bg-white dark:bg-slate-900/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Clock className="w-40 h-40" />
            </div>

            <div className="relative space-y-12 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-500 before:via-blue-200 dark:before:via-blue-800 before:to-slate-100 dark:before:to-slate-800">
              {steps.map((step, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={step.id} 
                  className="relative flex items-start group"
                >
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-slate-900 shadow-xl z-10 shrink-0 transition-transform group-hover:scale-110 ${
                    step.status === 'completed' ? 'bg-blue-600 text-white' : 
                    step.status === 'current' ? 'bg-orange-500 text-white animate-pulse' : 
                    'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}>
                    {step.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : step.icon}
                  </div>
                  <div className="ml-6 pt-1 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                      <h3 className={`text-lg font-bold ${step.status === 'current' ? 'text-orange-600 dark:text-orange-400' : 'text-slate-900 dark:text-white'}`}>
                        {step.title}
                      </h3>
                      <span className="text-xs font-medium text-slate-400 italic">{step.date}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                      {step.desc}
                    </p>
                    {step.status === 'current' && (
                      <div className="mt-4 p-4 rounded-2xl bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-800/30">
                        <div className="flex items-start space-x-3">
                          <Info className="w-4 h-4 text-orange-500 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-orange-800 dark:text-orange-300 mb-1">What's happening now?</p>
                            <p className="text-xs text-orange-700 dark:text-orange-400 leading-relaxed">
                              We have submitted your portfolio to the university board. This process usually takes 5-7 business days. We will notify you as soon as we receive an update.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <ShieldCheck className="w-5 h-5 mr-2 text-blue-400" />
              Verified Status
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Your application is being handled by a certified senior consultant. All document uploads are encrypted and secure.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Application Strength</span>
                <span className="text-emerald-400 font-bold">Excellent</span>
              </div>
              <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[92%]"></div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Quick Help</h3>
            <div className="space-y-4">
              <button 
                onClick={() => toast.info("Check our FAQ section in Support for detailed information on common processing delays.")}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 transition-colors group active:scale-[0.98]"
              >
                <span className="text-sm font-medium">Common delays</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => navigate("/support")}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 transition-colors group active:scale-[0.98]"
              >
                <span className="text-sm font-medium">Contact my consultant</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronRight(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m9 18 6-6-6-6"/></svg>
  );
}
