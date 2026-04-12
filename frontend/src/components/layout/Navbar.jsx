import { Bell, Search, Sparkles } from "lucide-react";
import Button from "../ui/Button";
import { useAuthStore } from "../../store/authStore";

export default function Navbar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-background/75 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-sm uppercase tracking-[0.28em] text-slate-500">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            Resume IQ Workspace
          </p>
          <h1 className="font-display text-2xl font-semibold text-white">Build sharper resumes with signal, not guesswork.</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 lg:flex">
            <Search className="h-4 w-4 text-cyan-300" />
            <span className="text-sm text-slate-500">Search insights</span>
          </div>
          <button className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-slate-300 transition hover:border-cyan-300/40 hover:text-cyan-200">
            <Bell className="h-4 w-4" />
          </button>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-white">{user?.name || "Guest"}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <Button variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
