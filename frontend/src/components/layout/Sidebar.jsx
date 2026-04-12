import { BarChart3, Briefcase, FileText, History, LayoutDashboard, Library, LogOut, UploadCloud, UserCircle2 } from "lucide-react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "../../store/authStore";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Upload Resume", icon: UploadCloud },
  { to: "/vault", label: "Resume Vault", icon: FileText },
  { to: "/history", label: "History", icon: History },
  { to: "/jds", label: "JD Library", icon: Library },
  { to: "/profile", label: "Profile", icon: UserCircle2 },
];

export default function Sidebar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const initials = (user?.name || "RI")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-24 h-fit overflow-hidden rounded-[32px] border border-white/10 bg-[#0D0D14]/95 p-5 shadow-panel backdrop-blur-2xl"
    >
      <div className="mb-8 flex items-center gap-3">
        <div className="gradient-primary glow-violet rounded-2xl p-3 text-white">
          <Briefcase className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-xl font-semibold text-white">Resume IQ</p>
          <p className="text-sm text-slate-500">NLP Resume Analyzer</p>
        </div>
      </div>

      <nav className="relative space-y-2 pb-8">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-2xl border-l-2 px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "border-l-primary bg-primary/15 text-violet-200 shadow-violet"
                  : "border-l-transparent text-slate-400 hover:border-l-primary/70 hover:bg-primary/10 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`h-4 w-4 transition ${isActive ? "text-violet-200" : "text-slate-500 group-hover:text-violet-200"}`} />
                {label}
              </>
            )}
          </NavLink>
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D0D14] to-transparent" />
      </nav>

      <div className="mt-3 rounded-3xl border border-amber-400/15 bg-amber-400/10 p-4">
        <div className="mb-2 flex items-center gap-2 text-amber-200">
          <BarChart3 className="h-4 w-4" />
          <span className="text-sm font-semibold">Growth mode</span>
        </div>
        <p className="text-sm leading-6 text-slate-400">Track score trends and refine each resume version with targeted feedback.</p>
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
        <div className="gradient-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display font-semibold text-white">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user?.name || "Guest"}</p>
          <p className="truncate text-xs text-slate-500">{user?.email || "Not signed in"}</p>
        </div>
        <button onClick={logout} className="rounded-xl border border-white/10 p-2 text-slate-500 transition hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-200">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </motion.aside>
  );
}
