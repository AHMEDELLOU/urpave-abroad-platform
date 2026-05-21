import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import StudentLayout from "../layouts/StudentLayout";
import ProtectedRoute from "./ProtectedRoute";
import { Loader2 } from "lucide-react";

// Lazy load pages for better performance and smaller initial bundle size
const HomePage = lazy(() => import("../pages/HomePage"));
const LandingPage = lazy(() => import("../pages/LandingPage"));
const StudentRegisterPage = lazy(() => import("../pages/StudentRegisterPage"));
const StudentLoginPage = lazy(() => import("../pages/StudentLoginPage"));
const Documents = lazy(() => import("../pages/student/Documents"));
const ApplicationWizard = lazy(() => import("../pages/student/ApplicationWizard"));
const Dashboard = lazy(() => import("../pages/student/Dashboard"));
const ProfilePage = lazy(() => import("../pages/student/ProfilePage"));
const SettingsPage = lazy(() => import("../pages/student/SettingsPage"));
const UniversitiesPage = lazy(() => import("../pages/student/UniversitiesPage"));
const StatusTracker = lazy(() => import("../pages/student/StatusTracker"));
const ChecklistPage = lazy(() => import("../pages/student/ChecklistPage"));
const StudyOptionsPage = lazy(() => import("../pages/student/StudyOptionsPage"));
const NotificationsPage = lazy(() => import("../pages/student/NotificationsPage"));
const PaymentsPage = lazy(() => import("../pages/student/PaymentsPage"));
const ReceiptsPage = lazy(() => import("../pages/student/ReceiptsPage"));
const OnboardingPage = lazy(() => import("../pages/student/OnboardingPage"));
const AppointmentsPage = lazy(() => import("../pages/student/AppointmentsPage"));
const AIAssistantPage = lazy(() => import("../pages/student/AIAssistantPage"));
const SupportPage = lazy(() => import("../pages/SupportPage"));
const ForgotPasswordPage = lazy(() => import("../pages/ForgotPasswordPage"));

const PageLoader = () => (
  <div className="flex h-[60vh] w-full items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-[#0f3b7f]" />
      <p className="text-slate-500 font-medium animate-pulse">Loading page...</p>
    </div>
  </div>
);

export default function StudentRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<StudentLoginPage />} />
        <Route path="/register" element={<StudentRegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected Routes — must be logged in as a student */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route element={<StudentLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="application" element={<ApplicationWizard />} />
            <Route path="status" element={<StatusTracker />} />
            <Route path="documents" element={<Documents />} />
            <Route path="universities" element={<UniversitiesPage />} />
            <Route path="checklist" element={<ChecklistPage />} />
            <Route path="study-options" element={<StudyOptionsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="receipts" element={<ReceiptsPage />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="ai-assistant" element={<AIAssistantPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<div className="p-8"><h1 className="text-3xl font-bold">Coming Soon</h1><p className="mt-4 text-muted-foreground">This feature is under development.</p></div>} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
