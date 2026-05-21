import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";
import { Loader2 } from "lucide-react";

// Lazy loaded pages
const AdminLoginPage = lazy(() => import("../pages/AdminLoginPage"));
const Dashboard = lazy(() => import("../pages/admin/Dashboard"));
const StudentsManagement = lazy(() => import("../pages/admin/StudentsManagement"));
const ApplicationsManagement = lazy(() => import("../pages/admin/ApplicationsManagement"));
const DocumentsReview = lazy(() => import("../pages/admin/DocumentsReview"));
const Universities = lazy(() => import("../pages/admin/Universities"));
const Programs = lazy(() => import("../pages/admin/Programs"));
const Notifications = lazy(() => import("../pages/admin/Notifications"));
const PaymentsVerification = lazy(() => import("../pages/admin/PaymentsVerification"));
const AppointmentsManagement = lazy(() => import("../pages/admin/AppointmentsManagement"));
const SupportTickets = lazy(() => import("../pages/admin/SupportTickets"));
const AIInsights = lazy(() => import("../pages/admin/AIInsights"));
const SystemMonitoring = lazy(() => import("../pages/admin/SystemMonitoring"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));

const AdminPageLoader = () => (
  <div className="flex h-[60vh] w-full items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-[#0f3b7f]" />
      <p className="text-slate-500 font-medium animate-pulse">Loading dashboard...</p>
    </div>
  </div>
);

export default function AdminRoutes() {
  return (
    <Suspense fallback={<AdminPageLoader />}>
      <Routes>
        {/* Public Route — Admin Login */}
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Protected Routes — admin role required */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="students" element={<StudentsManagement />} />
            <Route path="applications" element={<ApplicationsManagement />} />
            <Route path="documents" element={<DocumentsReview />} />
            <Route path="universities" element={<Universities />} />
            <Route path="programs" element={<Programs />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="payments" element={<PaymentsVerification />} />
            <Route path="appointments" element={<AppointmentsManagement />} />
            <Route path="support" element={<SupportTickets />} />
            <Route path="ai-insights" element={<AIInsights />} />
            <Route path="monitoring" element={<SystemMonitoring />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<div className="p-8"><h1 className="text-3xl font-bold">Coming Soon</h1><p className="mt-4 text-muted-foreground">This admin feature is under development.</p></div>} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
