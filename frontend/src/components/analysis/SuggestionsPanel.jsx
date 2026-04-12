import { Copy } from "lucide-react";
import toast from "react-hot-toast";

export default function SuggestionsPanel({ suggestions = [] }) {
  const copySuggestion = async (suggestion) => {
    await navigator.clipboard.writeText(suggestion);
    toast.success("Suggestion copied");
  };

  return (
    <div className="glass-panel p-5">
      <h3 className="mb-5 font-display text-xl font-semibold text-white">Improvement Suggestions</h3>
      <ol className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <li key={`${index}-${suggestion}`} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm leading-6 text-slate-300">
                <span className="mr-2 font-bold text-cyan-200">{index + 1}.</span>
                {suggestion}
              </p>
              <button onClick={() => copySuggestion(suggestion)} className="rounded-xl border border-white/10 p-2 text-slate-500 transition hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-cyan-200">
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
