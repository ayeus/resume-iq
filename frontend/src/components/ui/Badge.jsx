export default function Badge({ children, tone = "default", className = "" }) {
  const tones = {
    default: "border-white/10 bg-white/[0.05] text-slate-200",
    success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
    danger: "border-rose-400/20 bg-rose-400/10 text-rose-200",
    warning: "border-amber-400/20 bg-amber-400/10 text-amber-200",
    info: "border-cyan-400/20 bg-cyan-400/10 text-cyan-200",
  };

  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]} ${className}`}>{children}</span>;
}
