import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  Clock, 
  Trash2,
  FileText,
  CreditCard,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const initialNotifications = [
  {
    id: 1,
    title: "Document Approved",
    message: "Your Passport Scan has been successfully verified by our senior consultant.",
    time: "2 hours ago",
    type: "success",
    iconType: "file",
    read: false,
    actionPath: "/documents",
    actionLabel: "View Documents",
  },
  {
    id: 2,
    title: "Action Required: Academic Records",
    message: "Your High School Transcript seems to be missing the final page. Please re-upload the full document.",
    time: "5 hours ago",
    type: "warning",
    iconType: "alert",
    read: false,
    actionPath: "/documents",
    actionLabel: "Fix Document",
  },
  {
    id: 3,
    title: "Payment Received",
    message: "We have confirmed receipt of your initial registration fee of $250.",
    time: "1 day ago",
    type: "success",
    iconType: "payment",
    read: true,
    actionPath: "/receipts",
    actionLabel: "View Receipt",
  },
  {
    id: 4,
    title: "New Study Option Available",
    message: "Based on your profile, the Kazan Federal University has opened a new Medicine program in English.",
    time: "2 days ago",
    type: "info",
    iconType: "bell",
    read: true,
    actionPath: "/universities",
    actionLabel: "Explore",
  },
  {
    id: 5,
    title: "Welcome to Urpave!",
    message: "Thank you for choosing Urpave Abroad. Start by completing your profile in the settings page.",
    time: "1 week ago",
    type: "info",
    iconType: "info",
    read: true,
    actionPath: "/profile",
    actionLabel: "Complete Profile",
  },
];

function getIcon(iconType, type) {
  const iconMap = {
    file: FileText,
    alert: AlertCircle,
    payment: CreditCard,
    bell: Bell,
    info: Info,
  };
  const Icon = iconMap[iconType] || Bell;
  return <Icon className="w-5 h-5" />;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const clearAll = () => {
    setNotifications([]);
    toast.success("All notifications cleared");
  };

  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotif = (id, e) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success("Notification removed");
  };

  const handleNotifClick = (notif) => {
    markRead(notif.id);
    if (notif.actionPath) {
      navigate(notif.actionPath);
    }
  };

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            Stay updated with your application status and messages.
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                {unreadCount} unread
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-sm font-semibold text-blue-600 hover:underline transition-colors"
            >
              Mark all as read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              aria-label="Clear all notifications"
              className="p-2 text-slate-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-xl"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {notifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-1">You're all caught up!</h3>
              <p className="text-slate-500 text-sm">No notifications at the moment.</p>
            </motion.div>
          ) : (
            notifications.map((notif, idx) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                transition={{ delay: idx * 0.03 }}
                key={notif.id}
                onClick={() => handleNotifClick(notif)}
                className={`group relative p-6 rounded-[2rem] border transition-all cursor-pointer ${
                  notif.read
                    ? "bg-white dark:bg-slate-900/40 border-slate-100 dark:border-slate-800"
                    : "bg-blue-50/30 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/30 shadow-sm"
                }`}
              >
                {!notif.read && (
                  <div className="absolute top-6 left-6 w-2 h-2 bg-blue-600 rounded-full" />
                )}

                {/* Delete button */}
                <button
                  onClick={(e) => deleteNotif(notif.id, e)}
                  aria-label="Delete notification"
                  className="absolute top-5 right-5 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-start space-x-5">
                  <div
                    className={`p-3 rounded-2xl shrink-0 ${
                      notif.type === "success"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20"
                        : notif.type === "warning"
                        ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20"
                        : "bg-blue-50 text-blue-600 dark:bg-blue-900/20"
                    }`}
                  >
                    {getIcon(notif.iconType, notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <h3
                        className={`font-bold text-base truncate ${
                          notif.read
                            ? "text-slate-700 dark:text-slate-300"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {notif.title}
                      </h3>
                      <span className="text-[10px] font-medium text-slate-400 flex items-center shrink-0">
                        <Clock className="w-3 h-3 mr-1" /> {notif.time}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {notif.message}
                    </p>

                    {notif.actionLabel && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleNotifClick(notif); }}
                        className={`mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all ${
                          notif.type === "warning"
                            ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                            : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 hover:text-blue-600"
                        }`}
                      >
                        {notif.actionLabel}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
