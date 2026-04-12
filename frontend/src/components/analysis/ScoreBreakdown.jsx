const bars = [
  { key: "skills_match", label: "Skills Match" },
  { key: "keyword_match", label: "Keyword Match" },
  { key: "semantic_similarity", label: "Semantic Similarity" },
  { key: "section_completeness", label: "Section Completeness" },
  { key: "action_verbs", label: "Action Verbs" },
];

export default function ScoreBreakdown({ scores = {} }) {
  return (
    <div className="glass-panel p-5">
      <h3 className="mb-5 font-display text-xl font-semibold text-white">Score Breakdown</h3>
      <div className="space-y-4">
        {bars.map((bar) => {
          const value = Math.round(scores[bar.key] || 0);
          const color = value > 75 ? "bg-emerald-400" : value >= 50 ? "bg-amber-400" : "bg-rose-400";
          return (
            <div key={bar.key}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-300">{bar.label}</span>
                <span className="font-semibold text-white">{value}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
