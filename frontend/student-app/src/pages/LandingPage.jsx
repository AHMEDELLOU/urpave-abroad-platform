import { motion } from "framer-motion";
import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  Globe, Plane, ArrowRight, BookOpen,
  Stethoscope, Cpu, Briefcase, PlaneTakeoff, Languages,
  FileCheck, UserCheck, Send, MapPin, CheckCircle,
  BadgeCheck, FileText, Bell,
  CreditCard, Calendar, Bot, Menu, X, LogOut
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Display name for the nav bar
  const displayName = user?.first_name || user?.email?.split("@")[0] || "Student";

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-blue-50 font-sans text-slate-800">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate("/")}>
              <div className="w-10 h-10 bg-gradient-to-br from-[#0f3b7f] to-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
                U
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-xl font-bold text-[#0f3b7f]">URPAVE</span>
                <span className="text-[10px] font-bold text-[#f3811f] uppercase tracking-widest">Abroad</span>
              </div>
            </div>

            <div className="hidden lg:flex space-x-8 items-center font-medium text-slate-600">
              <a href="#" className="hover:text-[#f3811f] transition-colors">Home</a>
              <a href="#study-options" className="hover:text-[#f3811f] transition-colors">Study Options</a>
              <a href="#how-it-works" className="hover:text-[#f3811f] transition-colors">How It Works</a>
              <a href="#documents" className="hover:text-[#f3811f] transition-colors">Documents</a>
              <NavLink to="/support" className="hover:text-[#f3811f] transition-colors">Support</NavLink>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
                    <div className="w-6 h-6 rounded-full bg-[#0f3b7f] flex items-center justify-center text-white text-[10px] font-bold">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-bold text-[#0f3b7f]">Hi, {displayName}</span>
                  </div>
                  <Link
                    to="/dashboard"
                    className="bg-gradient-to-r from-[#0f3b7f] to-blue-700 text-white px-6 py-2.5 rounded-full font-bold shadow-md hover:shadow-lg transition-all"
                  >
                    Go to Portal
                  </Link>
                  <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Sign out">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-[#0f3b7f] font-bold hover:text-[#f3811f] transition-colors">
                    Student Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-gradient-to-r from-[#0f3b7f] to-blue-700 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-2.5 rounded-full font-bold shadow-md transition-all hover:shadow-lg"
                  >
                    Start Application
                  </Link>
                </>
              )}
            </div>

            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-[#0f3b7f]">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
        <div className="md:w-1/2 space-y-8 z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-[#0f3b7f] font-semibold text-sm mb-4">
              ✨ Your Pathway to the World
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold text-[#0f3b7f] leading-tight">
              Start Your <span className="text-[#f3811f]">Study Journey</span> in Russia
            </h1>
            <p className="mt-6 text-lg text-slate-600 max-w-lg">
              Find top universities, explore programs, organize your documents, and get step-by-step guidance for your study abroad application.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex flex-wrap gap-4">
            <Link
              to="/register"
              className="bg-gradient-to-r from-[#f3811f] to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-orange-500/30 transition-all flex items-center space-x-2"
            >
              <span>Start Application</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#study-options" className="bg-white text-[#0f3b7f] border-2 border-blue-100 hover:border-blue-200 px-8 py-4 rounded-full font-bold shadow-sm transition-all">
              Explore Universities
            </a>
          </motion.div>
        </div>
        <div className="md:w-1/2 mt-12 md:mt-0 relative">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#a6ce39]/20 to-[#f3811f]/20 rounded-full blur-3xl -z-10"></div>
            <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop" alt="Students" className="rounded-3xl shadow-2xl border-4 border-white" />

            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }} className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#a6ce39]/20 rounded-full flex items-center justify-center text-[#a6ce39]">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">100+ Programs</p>
                <p className="text-xs text-slate-500">Available across Russia</p>
              </div>
            </motion.div>

            <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 5 }} className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#f3811f]/20 rounded-full flex items-center justify-center text-[#f3811f]">
                <Plane className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Visa Support</p>
                <p className="text-xs text-slate-500">Guaranteed guidance</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Study Options */}
      <section id="study-options" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0f3b7f]">Popular Study Options</h2>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">Explore high-quality educational programs available for international students at prestigious Russian universities.</p>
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
              <motion.div key={idx} whileHover={{ y: -5 }} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-all cursor-pointer">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${option.color}`}>
                  <option.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-[#0f3b7f] mb-2">{option.title}</h3>
                <p className="text-slate-600 text-sm">Discover top-ranked universities offering world-class {option.title.toLowerCase()} programs.</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-blue-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0f3b7f]">How It Works</h2>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">Your journey to studying in Russia made simple with our 6-step process.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative">
            {[
              { step: "01", title: "Choose Program", desc: "Select your desired course and university.", icon: BookOpen },
              { step: "02", title: "Submit Documents", desc: "Upload required academic and personal documents.", icon: FileCheck },
              { step: "03", title: "Agency Review", desc: "We review your file for completeness.", icon: UserCheck },
              { step: "04", title: "Apply to University", desc: "We submit your application to the university.", icon: Send },
              { step: "05", title: "Track Admission", desc: "Monitor your acceptance status in real-time.", icon: MapPin },
              { step: "06", title: "Visa & Arrival", desc: "Prepare for your student visa and trip to Russia.", icon: CheckCircle }
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all relative overflow-hidden border border-slate-100">
                <div className="text-5xl font-black text-slate-100 absolute -top-2 -right-2 z-0">{item.step}</div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-[#0f3b7f]/10 text-[#0f3b7f] rounded-full flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-[#0f3b7f] mb-6">Why Study in Russia?</h2>
              <div className="space-y-6">
                {[
                  { title: "Affordable Tuition", desc: "High-quality education at a fraction of the cost compared to the West." },
                  { title: "Recognized Universities", desc: "Degrees widely recognized worldwide by WHO, UNESCO, and more." },
                  { title: "Student Visa Guidance", desc: "Simplified visa processing with our expert assistance." },
                  { title: "Accommodation Support", desc: "Guaranteed comfortable university hostels for international students." },
                  { title: "Language Support", desc: "Learn in English or take a Russian prep year." }
                ].map((benefit, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="mt-1 bg-[#a6ce39]/20 p-1 rounded-full text-[#a6ce39] h-fit">
                      <BadgeCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{benefit.title}</h4>
                      <p className="text-sm text-slate-600">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/2">
              <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop" alt="Campus" className="rounded-3xl shadow-xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section id="documents" className="py-20 bg-[#0f3b7f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold">Required Documents</h2>
            <p className="mt-4 text-blue-200 max-w-2xl mx-auto">Prepare these documents to start your application process smoothly.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-8 max-w-4xl mx-auto">
            {[
              "Valid Passport",
              "Academic Certificates",
              "Transcripts",
              "Passport Photos",
              "Medical Certificate",
              "Application Form"
            ].map((doc, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl flex flex-col items-center text-center">
                <FileText className="w-8 h-8 text-[#f3811f] mb-4" />
                <span className="font-semibold">{doc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portal Preview */}
      <section className="py-24 bg-blue-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0f3b7f]">Everything You Need in One Portal</h2>
          <p className="mt-4 text-slate-600 max-w-2xl mx-auto">Experience our modern student portal designed to keep your application organized and stress-free.</p>
        </div>

        <div className="max-w-6xl mx-auto relative px-4">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f3b7f]/5 to-[#f3811f]/5 rounded-[3rem] transform -rotate-2 scale-105 -z-10"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Fake Portal Cards */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-blue-100 text-blue-600 p-3 rounded-xl"><MapPin className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">Status Tracker</h4><p className="text-sm text-slate-500">Live application updates</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-orange-100 text-orange-600 p-3 rounded-xl"><FileCheck className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">Documents Checklist</h4><p className="text-sm text-slate-500">Manage uploads</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-green-100 text-green-600 p-3 rounded-xl"><Bell className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">Notifications</h4><p className="text-sm text-slate-500">Instant alerts</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-purple-100 text-purple-600 p-3 rounded-xl"><CreditCard className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">Payments</h4><p className="text-sm text-slate-500">Secure transactions</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-rose-100 text-rose-600 p-3 rounded-xl"><Calendar className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">Appointments</h4><p className="text-sm text-slate-500">Book counseling</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4">
              <div className="bg-sky-100 text-sky-600 p-3 rounded-xl"><Bot className="w-6 h-6" /></div>
              <div><h4 className="font-bold text-slate-800">AI Assistant</h4><p className="text-sm text-slate-500">24/7 intelligent support</p></div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 bg-[#0f3b7f] hover:bg-blue-800 text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all"
            >
              <span>Create Your Account</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 bg-[#f3811f] rounded-lg flex items-center justify-center text-white font-bold">U</div>
              <span className="text-xl font-bold text-white">URPAVE Abroad</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm mb-6">
              Your Pathway to the World. We connect ambitious students with top-tier universities in Russia for a brighter future.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#study-options" className="hover:text-white transition-colors">Study Options</a></li>
              <li><a href="#how-it-works" className="hover:text-white transition-colors">Process</a></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Student Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>info@urpaveabroad.com</li>
              <li>+1 (555) 123-4567</li>
              <li>Moscow, Russia</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-800 text-sm text-center text-slate-500">
          &copy; {new Date().getFullYear()} Urpave Abroad. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
