import { Phone, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function SupportContactCard() {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-full relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-500">
        <Phone size={120} />
      </div>

      <div className="flex items-start justify-between mb-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
            <Phone size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Call Support</h3>
            <p className="text-slate-500 mt-1">Talk to us directly</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-8 relative z-10 flex-grow">
        <div className="flex items-center gap-3 text-slate-600">
          <CheckCircle2 size={18} className="text-emerald-500" />
          <span>Multilingual support available</span>
        </div>
        <div className="flex flex-col gap-1 mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Direct Line
          </span>
          <span className="text-2xl font-bold text-slate-800 tracking-tight">
            +7 960 065 9884
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-auto flex flex-col gap-3">
        <a
          href="https://wa.me/79600659884"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all bg-[#25D366] hover:bg-[#1DA851] text-white shadow-md hover:shadow-lg shadow-green-200"
        >
          {/* Custom simple WhatsApp icon using SVG since Lucide might not have brand logos sometimes or it's named differently */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          WhatsApp Support
        </a>

        <a
          href="https://t.me/urpavesupport"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all bg-[#0088cc] hover:bg-[#0077b5] text-white shadow-md hover:shadow-lg shadow-blue-200"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
          Telegram Support
        </a>
      </div>
    </motion.div>
  );
}
