import { useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, File, CheckCircle, Clock, AlertTriangle, XCircle, MoreVertical } from "lucide-react";

const initialDocs = [
  { id: 1, name: "Passport_Scan_Final.pdf", type: "PDF", size: "2.4 MB", status: "Accepted", date: "Oct 12, 2026" },
  { id: 2, name: "HighSchool_Transcript.pdf", type: "PDF", size: "1.1 MB", status: "Pending", date: "Oct 14, 2026" },
  { id: 3, name: "Motivation_Letter_v2.docx", type: "DOCX", size: "845 KB", status: "Needs Update", date: "Oct 15, 2026", note: "Please add your handwritten signature." },
];

export default function Documents() {
  const [dragActive, setDragActive] = useState(false);
  
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">My Documents</h1>
        <p className="text-muted-foreground">Upload and manage all your required documents securely.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Upload Area */}
          <div 
            className={`relative flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-all duration-300 ${dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]' : 'border-border bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={(e) => { handleDrag(e); }}
          >
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4 shadow-sm">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Drag & Drop files here</h3>
            <p className="text-muted-foreground text-sm text-center max-w-sm mb-6">
              Supported files: PDF, JPG, PNG, DOCX. Maximum file size: 10MB.
            </p>
            <button className="px-6 py-2.5 bg-foreground text-background font-medium rounded-full hover:scale-105 transition-transform shadow-lg">
              Browse Files
            </button>
          </div>

          {/* Document List */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Uploaded Documents</h3>
            <div className="space-y-3">
              {initialDocs.map((doc, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={doc.id} 
                  className="glass-card p-4 rounded-2xl flex items-center justify-between group hover:border-blue-200 dark:hover:border-blue-800 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${doc.type === 'PDF' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'}`}>
                      <File className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{doc.name}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{doc.size} • {doc.date}</p>
                      {doc.note && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center">
                          <AlertTriangle className="w-3 h-3 mr-1" /> {doc.note}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <StatusBadge status={doc.status} />
                    <button className="p-2 text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Checklist */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 border-t-4 border-t-blue-500">
            <h3 className="text-lg font-semibold mb-1">Required Documents</h3>
            <p className="text-sm text-muted-foreground mb-6">Complete these to proceed to the next step.</p>
            
            <div className="space-y-4">
              <ChecklistItem title="Valid Passport" status="done" />
              <ChecklistItem title="High School Transcript" status="pending" />
              <ChecklistItem title="Motivation Letter" status="error" />
              <ChecklistItem title="Language Certificate (IELTS/TOEFL)" status="todo" />
              <ChecklistItem title="Bank Statement" status="todo" />
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex justify-between text-sm mb-2 font-medium">
                <span>Progress</span>
                <span className="text-blue-600">40%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full w-2/5"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  let color = "";
  let Icon = null;
  
  switch(status) {
    case 'Accepted':
      color = "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800";
      Icon = CheckCircle;
      break;
    case 'Pending':
      color = "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
      Icon = Clock;
      break;
    case 'Needs Update':
      color = "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      Icon = AlertTriangle;
      break;
    case 'Rejected':
      color = "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      Icon = XCircle;
      break;
    default:
      color = "bg-slate-100 text-slate-700 border-slate-200";
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${color}`}>
      {Icon && <Icon className="w-3.5 h-3.5 mr-1" />}
      {status}
    </span>
  );
}

function ChecklistItem({ title, status }) {
  return (
    <div className="flex items-center space-x-3">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0
        ${status === 'done' ? 'bg-emerald-500 border-emerald-500 text-white' : 
          status === 'error' ? 'bg-amber-500 border-amber-500 text-white' :
          status === 'pending' ? 'border-blue-500 text-blue-500 border-2' :
          'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
        }
      `}>
        {status === 'done' && <CheckCircle className="w-3 h-3" />}
        {status === 'error' && <AlertTriangle className="w-3 h-3" />}
        {status === 'pending' && <Clock className="w-3 h-3" />}
      </div>
      <span className={`text-sm ${status === 'done' ? 'line-through text-muted-foreground' : 'font-medium'}`}>{title}</span>
    </div>
  );
}
