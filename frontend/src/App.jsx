import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import PrivateRoute from "./components/layout/PrivateRoute";
import Sidebar from "./components/layout/Sidebar";
import AnalysisResult from "./pages/AnalysisResult";
import AuthCallback from "./pages/AuthCallback";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import JDLibrary from "./pages/JDLibrary";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import ResumeVault from "./pages/ResumeVault";
import Signup from "./pages/Signup";
import UploadResume from "./pages/UploadResume";

function AppShell() {
  return (
    <div className="page-shell relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 gradient-aurora opacity-70" />
      <div className="pointer-events-none fixed inset-0 dot-grid opacity-[0.04]" />
      <Navbar />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <Sidebar />
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<PrivateRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadResume />} />
          <Route path="/analysis/:analysisId" element={<AnalysisResult />} />
          <Route path="/vault" element={<ResumeVault />} />
          <Route path="/history" element={<History />} />
          <Route path="/jds" element={<JDLibrary />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
