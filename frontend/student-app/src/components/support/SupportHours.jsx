import { Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function SupportHours() {
  const schedule = [
    { day: "Monday - Friday", hours: "09:00 – 18:00", active: true },
    { day: "Saturday", hours: "10:00 – 14:00", active: true },
    { day: "Sunday", hours: "Closed", active: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
          <Clock size={24} />
        </div>
        <h3 className="text-xl font-bold text-slate-800">Support Hours</h3>
      </div>

      <div className="space-y-4">
        {schedule.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between pb-4 border-b border-slate-100 last:border-0 last:pb-0"
          >
            <span
              className={`font-medium ${
                item.active ? "text-slate-700" : "text-slate-400"
              }`}
            >
              {item.day}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-sm font-semibold px-3 py-1 rounded-full ${
                  item.active
                    ? "bg-slate-100 text-slate-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {item.hours}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-slate-400 text-center uppercase tracking-wider font-semibold">
        All times are in Moscow Time (UTC+3)
      </p>
    </motion.div>
  );
}
