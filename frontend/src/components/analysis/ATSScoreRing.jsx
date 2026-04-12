import { useEffect, useMemo, useState } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import { gradeFromScore } from "../../utils/formatters";

export default function ATSScoreRing({ score = 0 }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimatedScore(score), 120);
    return () => window.clearTimeout(timer);
  }, [score]);

  const color = useMemo(() => {
    if (score > 75) return "#16a34a";
    if (score >= 50) return "#d97706";
    return "#dc2626";
  }, [score]);

  return (
    <div className="glass-panel p-6">
      <div className="mx-auto h-72 max-w-xs">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ name: "ATS", value: animatedScore, fill: color }]} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar background dataKey="value" cornerRadius={18} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="-mt-40 text-center">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">ATS Score</p>
          <p className="font-display text-6xl font-semibold text-white">{Math.round(score)}</p>
          <p className="mt-2 inline-flex rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-sm font-semibold text-slate-300">{gradeFromScore(score)} grade</p>
        </div>
      </div>
    </div>
  );
}
