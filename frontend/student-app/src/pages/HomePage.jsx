import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { 
  ArrowRight, 
  LogIn, 
  GraduationCap, 
  ShieldCheck, 
  Star,
  CheckCircle2,
  Building2,
  Users,
  Stethoscope,
  Cpu,
  Globe,
  Briefcase,
  PlaneTakeoff,
  Languages,
  BookOpen,
  FileCheck,
  UserCheck,
  Send,
  MapPin,
  CheckCircle,
  FileText,
  LogOut,
  User
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900 scroll-smooth">
      {/* Premium Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0f3b7f] to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">
              U
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tight text-[#0f3b7f]">URPAVE</span>
              <span className="text-[10px] font-bold text-[#f3811f] uppercase tracking-widest mt-0.5">Abroad</span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-8 text-sm font-bold text-slate-600">
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-blue-600">Home</button>
            <button onClick={() => scrollToSection("study-options")} className="hover:text-blue-600 transition-colors">Study Options</button>
            <button onClick={() => scrollToSection("how-it-works")} className="hover:text-blue-600 transition-colors">How It Works</button>
            <button onClick={() => scrollToSection("documents")} className="hover:text-blue-600 transition-colors">Documents</button>
            <Link to="/support" className="hover:text-blue-600 transition-colors">Support</Link>
            <div className="h-4 w-px bg-slate-200"></div>
            {user ? (
              <Link 
                to="/dashboard" 
                className="px-6 py-2.5 bg-[#0f3b7f] text-white rounded-full shadow-lg shadow-blue-900/20 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
              >
                <User className="w-4 h-4" />
                <span>Go to Portal</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="flex items-center space-x-2 text-[#0f3b7f] hover:opacity-80 transition-opacity">
                  <LogIn className="w-4 h-4" />
                  <span>Student Login</span>
                </Link>
                <Link 
                  to="/register" 
                  className="px-6 py-2.5 bg-[#0f3b7f] text-white rounded-full shadow-lg shadow-blue-900/20 hover:scale-105 active:scale-95 transition-all"
                >
                  Start Application
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-orange-50 rounded-full blur-3xl opacity-50"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100 text-[#0f3b7f] text-xs font-bold uppercase tracking-wider">
              <Star className="w-4 h-4 fill-blue-500 text-blue-500" />
              <span>Ranked #1 Student Portal for Russia</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-black text-[#0f3b7f] leading-[1.1]">
              Your Future in <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f3811f] to-orange-600">Russia</span> Starts Here.
            </h1>
            
            <p className="text-xl text-slate-600 leading-relaxed max-w-xl">
              Apply to top-tier Russian universities with ease. Our integrated portal manages your documents, visa, and admission in one secure place.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link 
                to="/register"
                className="w-full sm:w-auto px-10 py-5 bg-[#0f3b7f] text-white rounded-[2rem] font-black text-lg shadow-2xl shadow-blue-900/30 flex items-center justify-center space-x-3 hover:bg-blue-900 transition-all hover:translate-y-[-2px] active:translate-y-[0px]"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-6 h-6" />
              </Link>
              <Link 
                to="/login"
                className="w-full sm:w-auto px-10 py-5 bg-white text-[#0f3b7f] border-2 border-slate-100 rounded-[2rem] font-black text-lg shadow-xl hover:border-blue-200 transition-all flex items-center justify-center space-x-3"
              >
                <LogIn className="w-6 h-6" />
                <span>Student Login</span>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-blue-500 rounded-[3rem] rotate-3 -z-10 opacity-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1513326738677-b964603b136d?q=80&w=1949&auto=format&fit=crop" 
              alt="Saint Basil's Cathedral" 
              className="rounded-[3rem] shadow-2xl border-8 border-white object-cover aspect-[4/5]"
            />
          </motion.div>
        </div>
      </section>

      {/* Study Options */}
      <section id="study-options" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-[#0f3b7f]">Popular Study Options</h2>
            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">Explore high-quality educational programs available for international students at prestigious Russian universities.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Medicine (MBBS)", icon: Stethoscope, color: "bg-blue-100 text-blue-600" },
              { title: "Engineering", icon: Cpu, color: "bg-orange-100 text-orange-600" },
              { title: "IT & Computer Science", icon: Globe, color: "bg-green-100 text-green-600" },
              { title: "Business Administration", icon: Briefcase, color: "bg-purple-100 text-purple-600" },
              { title: "Aviation", icon: PlaneTakeoff, color: "bg-sky-100 text-sky-600" },
              { title: "Russian Language Prep", icon: Languages, color: "bg-rose-100 text-rose-600" }
            ].map((option, idx) => (
              <motion.div key={idx} whileHover={{ y: -5 }} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-all cursor-pointer group">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${option.color}`}>
                  <option.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-[#0f3b7f] mb-2">{option.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed text-balance">Discover top-ranked universities offering world-class {option.title.toLowerCase()} programs.</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-[#0f3b7f]">How It Works</h2>
            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">Your journey to studying in Russia made simple with our 6-step process.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Choose Program", desc: "Select your desired course and university.", icon: BookOpen },
              { step: "02", title: "Submit Documents", desc: "Upload required academic and personal documents.", icon: FileCheck },
              { step: "03", title: "Agency Review", desc: "We review your file for completeness.", icon: UserCheck },
              { step: "04", title: "Apply to University", desc: "We submit your application to the university.", icon: Send },
              { step: "05", title: "Track Admission", desc: "Monitor your acceptance status in real-time.", icon: MapPin },
              { step: "06", title: "Visa & Arrival", desc: "Prepare for your student visa and trip to Russia.", icon: CheckCircle }
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden border border-slate-100 group">
                <div className="text-5xl font-black text-slate-50 absolute -top-2 -right-2 z-0 group-hover:text-blue-50 transition-colors">{item.step}</div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-[#0f3b7f]/10 text-[#0f3b7f] rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section id="documents" className="py-24 bg-[#0f3b7f] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black">Required Documents</h2>
            <p className="text-blue-200 mt-4 max-w-2xl mx-auto text-lg">Prepare these documents to start your application process smoothly.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-10 max-w-4xl mx-auto">
            {[
              "Valid Passport",
              "Academic Certificates",
              "Transcripts",
              "Passport Photos",
              "Medical Certificate",
              "Application Form"
            ].map((doc, idx) => (
              <motion.div 
                whileHover={{ scale: 1.05 }}
                key={idx} 
                className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-3xl flex flex-col items-center text-center group"
              >
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#f3811f]/40 transition-colors">
                  <FileText className="w-8 h-8 text-[#f3811f]" />
                </div>
                <span className="font-bold text-lg tracking-tight">{doc}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#0f3b7f] flex items-center justify-center text-white font-bold text-xl">U</div>
                <span className="font-black text-2xl text-[#0f3b7f] tracking-tight">URPAVE ABROAD</span>
              </div>
              <p className="text-slate-500 text-lg leading-relaxed max-w-sm">
                Your Pathway to the World. We connect ambitious students with top-tier universities in Russia for a brighter future.
              </p>
            </div>
            <div>
              <h4 className="font-black text-[#0f3b7f] uppercase tracking-wider text-sm mb-6">Quick Links</h4>
              <div className="flex flex-col space-y-4">
                <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="text-slate-500 hover:text-blue-600 transition-colors font-bold text-left">Home</button>
                <button onClick={() => scrollToSection("study-options")} className="text-slate-500 hover:text-blue-600 transition-colors font-bold text-left">Study Options</button>
                <button onClick={() => scrollToSection("how-it-works")} className="text-slate-500 hover:text-blue-600 transition-colors font-bold text-left">How It Works</button>
                <Link to="/support" className="text-slate-500 hover:text-blue-600 transition-colors font-bold">Support</Link>
              </div>
            </div>
            <div>
              <h4 className="font-black text-[#0f3b7f] uppercase tracking-wider text-sm mb-6">Contact</h4>
              <div className="space-y-4 text-slate-500 font-bold">
                <p>info@urpaveabroad.com</p>
                <p>+7 (999) 123-4567</p>
                <p>Moscow, Russia</p>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-400 font-medium">© 2026 Urpave Abroad. All rights reserved.</p>
            <div className="flex space-x-8 text-sm font-bold text-slate-400">
              <Link to="/support" className="hover:text-blue-600">Privacy Policy</Link>
              <Link to="/support" className="hover:text-blue-600">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
