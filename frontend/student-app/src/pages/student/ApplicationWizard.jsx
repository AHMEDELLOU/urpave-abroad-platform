import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  MapPin, 
  GraduationCap, 
  FileText, 
  Send, 
  Loader2
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { countries } from "../../lib/countries";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";

const steps = [
  { id: 1, title: "Personal Details", icon: <FileText className="w-5 h-5" /> },
  { id: 2, title: "Study Preferences", icon: <MapPin className="w-5 h-5" /> },
  { id: 3, title: "Academic Background", icon: <GraduationCap className="w-5 h-5" /> },
  { id: 4, title: "Review & Submit", icon: <Send className="w-5 h-5" /> },
];

export default function ApplicationWizard() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    personal: {
      firstName: user?.full_name?.split(' ')[0] || "",
      lastName: user?.full_name?.split(' ').slice(1).join(' ') || "",
      dob: "",
      nationality: user?.nationality || ""
    },
    study: {
      universityId: location.state?.universityId || "",
      universityName: location.state?.universityName || "",
      degreeLevel: "Bachelor's Degree",
      fieldOfStudy: location.state?.fieldOfStudy || ""
    },
    academic: {
      institution: "",
      major: "",
      gradYear: "",
      gpa: ""
    }
  });

  const nextStep = () => {
    if (currentStep === steps.length) {
      handleSubmit();
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, steps.length));
  };

  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const updateFormData = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("You must be logged in to submit an application.");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";
      const response = await fetch(`${API_URL}/api/student/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          university: formData.study.universityName || "Moscow State University",
          program: formData.study.degreeLevel || "Bachelor's Degree"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit application");
      }

      toast.success("Application Submitted Successfully!", {
        description: "Admin panel has been notified. We will review your profile shortly.",
      });

      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">University Application</h1>
          <p className="text-muted-foreground">Apply to {formData.study.universityName || 'your dream university'} in Russia.</p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-3xl relative">
        <div className="flex items-center justify-between relative z-10">
          {steps.map((step) => (
            <div key={step.id} className="flex flex-col items-center relative z-10 w-full">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${currentStep > step.id ? 'bg-blue-600 border-blue-100 text-white' :
                    currentStep === step.id ? 'bg-white border-blue-500 text-blue-600 shadow-md shadow-blue-500/20 scale-110' :
                      'bg-white border-slate-100 text-slate-400'
                  }`}
              >
                {currentStep > step.id ? <Check className="w-6 h-6" /> : step.icon}
              </div>
              <span className={`text-[10px] font-bold mt-3 absolute -bottom-6 w-max uppercase tracking-widest ${currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                {step.title}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute top-[3.25rem] left-[10%] right-[10%] h-1 bg-slate-100 rounded-full z-0 -translate-y-1/2">
          <motion.div
            className="h-full bg-blue-500 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      <div className="glass-card rounded-[2.5rem] p-8 min-h-[450px] relative overflow-hidden mt-8 bg-white shadow-xl border border-border">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-8"
          >
            {currentStep === 1 && <PersonalDetailsForm formData={formData} updateFormData={updateFormData} />}
            {currentStep === 2 && <StudyPreferencesForm formData={formData} updateFormData={updateFormData} />}
            {currentStep === 3 && <AcademicBackgroundForm formData={formData} updateFormData={updateFormData} />}
            {currentStep === 4 && <ReviewSubmitForm formData={formData} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={prevStep}
          disabled={currentStep === 1 || submitting}
          className={`flex items-center px-6 py-2.5 rounded-2xl font-bold transition-all ${currentStep === 1 ? 'opacity-30 cursor-not-allowed text-muted-foreground bg-slate-100' :
              'bg-white border border-border hover:bg-slate-50 shadow-sm active:scale-95'
            }`}
        >
          <ChevronLeft className="w-5 h-5 mr-1" /> Back
        </button>

        <button
          onClick={nextStep}
          disabled={submitting}
          className="flex items-center px-10 py-3.5 rounded-2xl font-bold bg-[#0f3b7f] text-white hover:bg-blue-900 shadow-xl shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {currentStep === steps.length ? 'Submit to Admin' : 'Continue'}
              {currentStep !== steps.length && <ChevronRight className="w-5 h-5 ml-1" />}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function PersonalDetailsForm({ formData, updateFormData }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">Personal Details</h2>
        <p className="text-sm text-muted-foreground">Make sure this matches your passport exactly.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">First Name</label>
          <input type="text" value={formData.personal.firstName} onChange={(e) => updateFormData('personal', 'firstName', e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
          <input type="text" value={formData.personal.lastName} onChange={(e) => updateFormData('personal', 'lastName', e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Date of Birth</label>
          <input type="date" value={formData.personal.dob} onChange={(e) => updateFormData('personal', 'dob', e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nationality</label>
          <select value={formData.personal.nationality} onChange={(e) => updateFormData('personal', 'nationality', e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none">
            <option value="">Select Country</option>
            {countries.map(country => <option key={country} value={country}>{country}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

function StudyPreferencesForm({ formData, updateFormData }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">Study Preferences</h2>
        <p className="text-sm text-muted-foreground">Where and what would you like to study?</p>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">University / Institute</label>
          <input type="text" readOnly value={formData.study.universityName || "Not selected"} className="w-full px-4 py-3 bg-slate-100 border border-border rounded-xl outline-none font-bold text-[#0f3b7f]" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Degree Level</label>
          <select value={formData.study.degreeLevel} onChange={(e) => updateFormData('study', 'degreeLevel', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium">
            <option>Bachelor's Degree</option>
            <option>Master's Degree</option>
            <option>PhD</option>
            <option>Language Course</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function AcademicBackgroundForm({ formData, updateFormData }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">Academic Background</h2>
        <p className="text-sm text-muted-foreground">Please provide your previous education details.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Institution Name</label>
          <input type="text" value={formData.academic.institution} onChange={(e) => updateFormData('academic', 'institution', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Major</label>
          <input type="text" value={formData.academic.major} onChange={(e) => updateFormData('academic', 'major', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Graduation Year</label>
          <input type="number" value={formData.academic.gradYear} onChange={(e) => updateFormData('academic', 'gradYear', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">GPA</label>
          <input type="text" value={formData.academic.gpa} onChange={(e) => updateFormData('academic', 'gpa', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>
      </div>
    </div>
  );
}

function ReviewSubmitForm({ formData }) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-blue-50">
          <Check className="w-10 h-10 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold">Ready to Submit?</h2>
      </div>
      <div className="space-y-4">
        <SummarySection title="Personal" items={[`${formData.personal.firstName} ${formData.personal.lastName}`, `Nationality: ${formData.personal.nationality}`]} />
        <SummarySection title="Study Goals" items={[`Univ: ${formData.study.universityName}`, `Level: ${formData.study.degreeLevel}`]} />
        <SummarySection title="Academic" items={[`${formData.academic.institution}`, `Major: ${formData.academic.major}`, `GPA: ${formData.academic.gpa}`]} />
      </div>
      <div className="p-4 rounded-2xl bg-slate-50 border border-border">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input required type="checkbox" className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <span className="text-xs text-slate-500 leading-relaxed font-medium">I certify that the information provided is accurate and complete.</span>
        </label>
      </div>
    </div>
  );
}

function SummarySection({ title, items }) {
  return (
    <div className="p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300">{item}</span>
        ))}
      </div>
    </div>
  );
}
