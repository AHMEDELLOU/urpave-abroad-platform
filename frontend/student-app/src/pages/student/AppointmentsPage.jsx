import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  Video, 
  User, 
  Plus, 
  ChevronRight, 
  MapPin,
  X,
  Check,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

const initialAppointments = [
  {
    id: 1,
    title: "Visa Interview Preparation",
    with: "Dr. Elena Mikhailov",
    type: "Virtual Meeting",
    date: "Oct 24, 2026",
    time: "10:00 AM - 10:45 AM",
    status: "Upcoming",
    platform: "Zoom",
    link: "https://zoom.us/j/example",
  },
  {
    id: 2,
    title: "Document Review Session",
    with: "Agency Support Team",
    type: "In-Person",
    date: "Oct 20, 2026",
    time: "02:30 PM - 03:00 PM",
    status: "Cancelled",
    platform: "Branch Office",
    link: null,
  },
];

const timeSlots = [
  { time: "Tomorrow, 09:00 AM", available: true },
  { time: "Tomorrow, 11:30 AM", available: true },
  { time: "Wed, Oct 21, 10:00 AM", available: true },
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingSlot, setBookingSlot] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [cancelId, setCancelId] = useState(null);

  const handleJoinMeeting = (apt) => {
    if (apt.link) {
      window.open(apt.link, "_blank", "noopener,noreferrer");
    } else {
      toast.info("Meeting link will be sent to your email 15 minutes before the session.");
    }
  };

  const handleCancelAppointment = (id) => {
    setCancelId(id);
    setTimeout(() => {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "Cancelled" } : a))
      );
      setCancelId(null);
      toast.success("Appointment cancelled successfully.");
    }, 1000);
  };

  const handleBookSlot = async (slot) => {
    setBookingSlot(slot);
    setBookingLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setBookingLoading(false);
    setBookingSlot(null);
    setShowBookModal(false);
    const newApt = {
      id: Date.now(),
      title: "General Consultation",
      with: "Urpave Admissions Team",
      type: "Virtual Meeting",
      date: slot.time,
      time: "30 min session",
      status: "Upcoming",
      platform: "Zoom",
      link: "https://zoom.us/j/example",
    };
    setAppointments((prev) => [newApt, ...prev]);
    toast.success("Appointment booked!", { description: `Scheduled for ${slot.time}` });
  };

  const handleCalendarSync = async () => {
    setCalendarLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setCalendarLoading(false);
    toast.success("Calendar synced!", { description: "Your appointments are now synced with Google Calendar." });
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Schedule and manage your sessions with our experts.</p>
        </div>
        <button
          onClick={() => setShowBookModal(true)}
          className="px-6 py-3 bg-[#0f3b7f] text-white rounded-2xl font-bold shadow-lg hover:bg-blue-900 transition-all flex items-center space-x-2 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* New Appointment Modal */}
      <AnimatePresence>
        {showBookModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Book Appointment</h2>
                  <button
                    onClick={() => setShowBookModal(false)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mb-6">Choose an available time slot to schedule your consultation.</p>
                <div className="space-y-3">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.time}
                      onClick={() => handleBookSlot(slot)}
                      disabled={bookingLoading}
                      className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:border-blue-400 border border-transparent transition-all hover:bg-blue-50 dark:hover:bg-blue-900/20 disabled:opacity-60"
                    >
                      <div className="flex items-center space-x-3">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{slot.time}</span>
                      </div>
                      {bookingSlot?.time === slot.time && bookingLoading ? (
                        <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Available</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-[2.5rem] bg-white/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-bold">Scheduled Sessions</h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((apt, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={apt.id}
                  className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-start space-x-5">
                    <div className={`p-4 rounded-2xl shrink-0 ${apt.status === "Upcoming" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400 opacity-50"}`}>
                      {apt.type === "Virtual Meeting" ? <Video className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold">{apt.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                          apt.status === "Upcoming" ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-slate-500 font-medium">
                        <User className="w-3.5 h-3.5 mr-1.5" />
                        With {apt.with}
                      </div>
                      <div className="flex items-center text-xs text-slate-400 pt-1">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" />
                        {apt.date} • {apt.time}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {apt.status === "Upcoming" && (
                      <>
                        <button
                          onClick={() => handleJoinMeeting(apt)}
                          className="px-6 py-2.5 bg-[#0f3b7f] text-white rounded-xl text-xs font-bold shadow-md hover:scale-[1.02] transition-all active:scale-95"
                        >
                          Join Meeting
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(apt.id)}
                          disabled={cancelId === apt.id}
                          className="px-4 py-2.5 bg-red-50 text-red-500 rounded-xl text-xs font-bold hover:bg-red-100 transition-all disabled:opacity-60"
                        >
                          {cancelId === apt.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel"}
                        </button>
                      </>
                    )}
                    {apt.status === "Cancelled" && (
                      <button
                        onClick={() => setShowBookModal(true)}
                        className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all"
                      >
                        Reschedule
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-[2rem] p-8 bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-none shadow-xl">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-indigo-200" />
              Calendar Sync
            </h3>
            <p className="text-sm text-indigo-100/70 leading-relaxed mb-6">
              Automatically sync your Urpave appointments with Google Calendar or Outlook.
            </p>
            <button
              onClick={handleCalendarSync}
              disabled={calendarLoading}
              className="w-full py-3 bg-white text-indigo-700 rounded-xl font-bold text-xs shadow-lg hover:bg-indigo-50 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {calendarLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Connect Calendar"
              )}
            </button>
          </div>

          <div className="glass-card rounded-[2rem] p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <h2 className="text-lg font-bold mb-6">Available Time Slots</h2>
            <div className="space-y-3">
              {timeSlots.map((slot) => (
                <TimeSlot key={slot.time} time={slot.time} onBook={() => handleBookSlot(slot)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeSlot({ time, onBook }) {
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setBooked(true);
    toast.success("Slot reserved!", { description: time });
    onBook?.();
  };

  return (
    <div className={`flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border transition-all ${
      booked ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20" : "border-transparent hover:border-blue-400 cursor-pointer"
    }`}>
      <div className="flex items-center space-x-3">
        <Clock className={`w-4 h-4 ${booked ? "text-emerald-500" : "text-slate-400"}`} />
        <span className={`text-xs font-bold ${booked ? "text-emerald-700 dark:text-emerald-400" : "text-slate-700 dark:text-slate-300"}`}>
          {time}
        </span>
      </div>
      {booked ? (
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-lg">
          <Check className="w-3 h-3" /> Booked
        </span>
      ) : (
        <button
          onClick={handleClick}
          disabled={loading}
          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}
