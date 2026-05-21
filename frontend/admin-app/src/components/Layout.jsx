import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import AIAssistantWidget from "../ui/AIAssistantWidget";
import { motion } from "framer-motion";

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] text-foreground flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-x-hidden md:ml-64 relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/50 via-transparent to-transparent dark:from-blue-900/20 pointer-events-none" />
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-6 md:p-8 max-w-7xl mx-auto w-full relative z-10"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
      <AIAssistantWidget />
    </div>
  );
}
