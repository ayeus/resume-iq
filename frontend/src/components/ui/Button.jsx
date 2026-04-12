export default function Button({
  children,
  type = "button",
  variant = "primary",
  className = "",
  disabled = false,
  ...props
}) {
  const variants = {
    primary: "gradient-primary shimmer text-white shadow-violet hover:shadow-cyan",
    secondary: "border border-white/10 bg-white/[0.04] text-white hover:border-accent/50 hover:bg-accent/10 hover:text-cyan-100",
    ghost: "bg-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white",
    danger: "border border-rose-500/30 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
