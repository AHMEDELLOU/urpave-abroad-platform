import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, ChevronLeft, MapPin, GraduationCap, FileText, Send } from "lucide-react";

const steps = [
  { id: 1, title: "Personal Details", icon: <FileText className="w-5 h-5" /> },
  { id: 2, title: "Study Preferences", icon: <MapPin className="w-5 h-5" /> },
  { id: 3, title: "Academic Background", icon: <GraduationCap className="w-5 h-5" /> },
  { id: 4, title: "Review & Submit", icon: <Send className="w-5 h-5" /> },
];

export default function ApplicationWizard() {
  const [currentStep, setCurrentStep] = useState(1);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">My Application</h1>
        <p className="text-muted-foreground">Complete your application profile to get started.</p>
      </div>

      {/* Stepper Header */}
      <div className="glass-card p-6 rounded-3xl relative">
        <div className="flex items-center justify-between relative z-10">
          {steps.map((step, idx) => (
            <div key={step.id} className="flex flex-col items-center relative z-10 w-full">
              <div 
                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                  currentStep > step.id ? 'bg-blue-600 border-blue-100 dark:border-blue-900/40 text-white' :
                  currentStep === step.id ? 'bg-white dark:bg-slate-900 border-blue-500 text-blue-600 dark:text-blue-400 shadow-md shadow-blue-500/20 scale-110' :
                  'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'
                }`}
              >
                {currentStep > step.id ? <Check className="w-6 h-6" /> : step.icon}
              </div>
              <span className={`text-xs font-semibold mt-3 absolute -bottom-6 w-max ${
                currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step.title}
              </span>
            </div>
          ))}
        </div>
        
        {/* Progress Line */}
        <div className="absolute top-[3.25rem] left-[10%] right-[10%] h-1 bg-slate-100 dark:bg-slate-800 rounded-full z-0 -translate-y-1/2">
          <motion.div 
            className="h-full bg-blue-500 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Wizard Content */}
      <div className="glass-card rounded-3xl p-8 min-h-[400px] relative overflow-hidden mt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {currentStep === 1 && <PersonalDetailsForm />}
            {currentStep === 2 && <StudyPreferencesForm />}
            {currentStep === 3 && <div className="py-12 text-center text-muted-foreground">Academic Background fields...</div>}
            {currentStep === 4 && <div className="py-12 text-center text-muted-foreground">Final Review before Submission...</div>}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-6">
        <button 
          onClick={prevStep}
          disabled={currentStep === 1}
          className={`flex items-center px-6 py-2.5 rounded-full font-medium transition-colors ${
            currentStep === 1 ? 'opacity-50 cursor-not-allowed text-muted-foreground bg-slate-100 dark:bg-slate-800' : 
            'bg-white dark:bg-slate-800 border border-border hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm'
          }`}
        >
          <ChevronLeft className="w-5 h-5 mr-1" /> Back
        </button>
        
        <button 
          onClick={nextStep}
          className="flex items-center px-8 py-2.5 rounded-full font-medium bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/30 transition-transform active:scale-95"
        >
          {currentStep === steps.length ? 'Submit Application' : 'Continue'} 
          {currentStep !== steps.length && <ChevronRight className="w-5 h-5 ml-1" />}
        </button>
      </div>
    </div>
  );
}

function PersonalDetailsForm() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Personal Details</h2>
        <p className="text-sm text-muted-foreground">Make sure this matches your passport exactly.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">First Name</label>
          <input type="text" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="John" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Last Name</label>
          <input type="text" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" placeholder="Doe" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Date of Birth</label>
          <input type="date" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Nationality</label>
          <select className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none">
            <option>Select Country</option>
            <option>United States</option>
            <option>Turkey</option>
            <option>Germany</option>
            <option>France</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function StudyPreferencesForm() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Study Preferences</h2>
        <p className="text-sm text-muted-foreground">Where and what would you like to study?</p>
      </div>
      
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Desired Study Destination</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Germany', 'UK', 'USA', 'Canada', 'Australia', 'Turkey'].map(country => (
              <label key={country} className="flex items-center justify-center px-4 py-3 border border-border rounded-xl cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 transition-colors has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500 dark:has-[:checked]:bg-blue-900/30">
                <input type="checkbox" className="hidden" />
                <span className="text-sm font-medium">{country}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Degree Level</label>
          <select className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none">
            <option>Select Level</option>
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
