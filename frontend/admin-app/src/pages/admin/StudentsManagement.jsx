import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  Filter,
  MoreHorizontal,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Loader2,
  UserPlus,
  Camera,
  UploadCloud,
  X,
  Trash2
} from "lucide-react";
import { adminApi } from "../../api/adminApi";
import { toast } from "sonner";

export default function StudentsManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", university: "", avatarPreview: null });
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setRefreshing(true);
    try {
      const response = await adminApi.students.getAll();
      if (response.success) {
        setStudents(response.data);
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to sync student registry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this student profile?")) {
      try {
        const res = await adminApi.students.delete(id);
        if (res.success) {
          setStudents(prev => prev.filter(s => s.id !== id));
          toast.success("Student removed.");
        }
      } catch (error) {
        toast.error("Deletion failed.");
      }
    }
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-widest border border-blue-100">Live DB Access</span>
            {refreshing && <Loader2 className="w-3 h-3 animate-spin text-blue-600" />}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Student Management</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Real-time CRUD operations on student microservice.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchStudents}
            className="p-2.5 bg-white border border-border rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw className={`w-5 h-5 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl text-sm font-bold shadow-lg hover:opacity-90 transition-opacity active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </header>

      {/* Table Section */}
      <div className="glass-card rounded-[2.5rem] overflow-hidden border border-border shadow-xl bg-white dark:bg-slate-900/50 min-h-[500px]">
        <div className="p-6 border-b border-border bg-slate-50/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#0f3b7f]/20 transition-all font-medium shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading && !refreshing ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
               <Loader2 className="w-10 h-10 animate-spin text-[#0f3b7f]" />
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fetching Students...</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] text-slate-400 bg-slate-50/50 border-b border-border uppercase tracking-widest font-black">
                <tr>
                  <th className="px-8 py-5">Student Identity</th>
                  <th className="px-8 py-5">Contact Details</th>
                  <th className="px-8 py-5">Location</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                          {student.avatar ? (
                            <img src={student.avatar} className="w-full h-full object-cover" />
                          ) : (
                            <span className="font-bold text-slate-400">{student.name.charAt(0)}</span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-foreground text-base tracking-tight">{student.name}</div>
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">ID: {student.id.slice(0, 8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <div className="flex items-center text-xs font-medium text-slate-600">
                          <Mail className="w-3.5 h-3.5 mr-2 text-blue-500" />
                          {student.email}
                        </div>
                        <div className="flex items-center text-xs font-medium text-slate-600">
                          <Phone className="w-3.5 h-3.5 mr-2 text-emerald-500" />
                          {student.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center text-xs font-bold text-slate-500">
                        <Calendar className="w-3.5 h-3.5 mr-2 text-orange-500" />
                        {student.country}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => handleDelete(student.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                         >
                            <Trash2 className="w-4 h-4" />
                         </button>
                         <button className="p-2 text-slate-400 hover:text-[#0f3b7f] hover:bg-blue-50 rounded-xl transition-all">
                            <MoreHorizontal className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, icon }) {
  const isPositive = change.startsWith("+");
  return (
    <div className="glass-card p-6 rounded-3xl border border-border bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-[#0f3b7f]">{icon}</div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${isPositive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>{change}</span>
      </div>
      <h3 className="text-2xl font-bold">{value}</h3>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{title}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = {
    'Active': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Pending': 'bg-amber-50 text-amber-600 border-amber-100',
    'Reviewing': 'bg-blue-50 text-blue-600 border-blue-100',
    'Accepted': 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };
  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-widest ${colors[status] || 'bg-slate-50 text-slate-600 border-slate-100'}`}>
      {status}
    </span>
  );
}
