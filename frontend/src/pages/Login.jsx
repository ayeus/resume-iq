import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brain, CheckCircle2, Lock, Sparkles, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import LoginForm from "../components/auth/LoginForm";
import { loginRequest } from "../api/authApi";
import { useAuthStore } from "../store/authStore";

function AuthVisual() {
  return (
    <div className="relative hidden min-h-screen overflow-hidden bg-[#08080D] p-10 lg:block">
      <div className="absolute inset-0 gradient-aurora" />
      <div className="absolute inset-0 dot-grid opacity-[0.05]" />
      <div className="absolute right-16 top-16 h-44 w-44 animate-spin-slow rounded-full border border-dashed border-cyan-300/30" />
      <motion.div animate={{ y: [0, -16, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="relative z-10 mt-24 glass-panel p-6 glow-cyan">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Resume Score</p>
        <div className="mt-4 flex items-center gap-5">
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-cyan-300/70">
            <span className="font-display text-3xl font-semibold text-white">92%</span>
          </div>
          <div>
            <h3 className="font-display text-3xl font-semibold text-white">Excellent</h3>
            <span className="mt-3 inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-sm text-emerald-200">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              ATS ready
            </span>
          </div>
        </div>
      </motion.div>
      <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }} className="relative z-10 ml-16 mt-8 glass-panel p-6">
        <p className="mb-4 font-display text-2xl font-semibold text-white">Skill Match</p>
        {[
          ["Python", 94],
          ["React", 88],
          ["SQL", 76],
        ].map(([skill, value]) => (
          <div key={skill} className="mb-4">
            <div className="mb-2 flex justify-between text-sm text-slate-300">
              <span>{skill}</span>
              <span>{value}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10">
              <div className="h-full rounded-full gradient-primary" style={{ width: `${value}%` }} />
            </div>
          </div>
        ))}
      </motion.div>
      <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.2 }} className="relative z-10 ml-4 mt-8 max-w-md glass-panel p-6">
        <p className="mb-4 font-display text-2xl font-semibold text-white">3 Keywords Missing</p>
        {["Kubernetes", "Observability", "System Design"].map((keyword) => (
          <span key={keyword} className="mr-2 inline-flex rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-sm text-rose-200">
            <XCircle className="mr-2 h-4 w-4" />
            {keyword}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
  };

  const handleLinkedInLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/linkedin`;
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const data = await loginRequest(values);
      login(data.access_token, data.user, data.refresh_token);
      toast.success("Welcome back");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3">
            <div className="gradient-primary flex h-12 w-12 items-center justify-center rounded-2xl glow-violet">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-white">Resume IQ</p>
              <p className="text-sm text-slate-500">Secure NLP workspace</p>
            </div>
          </div>
          <div className="mb-7">
            <p className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-cyan-300">
              <Lock className="h-4 w-4" />
              Welcome Back
            </p>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-tight text-white">Login to <span className="gradient-text">Resume IQ</span></h1>
          </div>
          <LoginForm onSubmit={handleSubmit} loading={loading} onGoogleLogin={handleGoogleLogin} onLinkedInLogin={handleLinkedInLogin} />
        </div>
      </motion.div>
      <AuthVisual />
    </div>
  );
}
