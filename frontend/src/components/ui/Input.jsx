import { forwardRef } from "react";

const Input = forwardRef(function Input({ label, error, className = "", ...props }, ref) {
  return (
    <label className="block space-y-2">
      {label ? <span className="text-sm font-semibold text-slate-200">{label}</span> : null}
      <input
        ref={ref}
        className={`w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-primary/70 focus:ring-2 focus:ring-primary/30 focus:shadow-violet ${className}`}
        {...props}
      />
      {error ? <span className="text-sm text-rose-300">{error}</span> : null}
    </label>
  );
});

export default Input;
