import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate } from "../../utils/formatters";

export default function ScoreTrendChart({ data = [] }) {
  const chartData = data.map((item) => ({
    ...item,
    date: formatDate(item.created_at),
    score: item.overall_score || item.scores?.overall || 0,
  }));

  return (
    <div className="glass-panel p-5">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-xl font-semibold text-white">Score Trend</h3>
        <p className="text-sm text-slate-500">Track how each resume version improves over time.</p>
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="date" stroke="#71717a" />
            <YAxis stroke="#71717a" domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                background: "#111118",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "16px",
                color: "#fff",
              }}
            />
            <Line type="monotone" dataKey="score" stroke="#06B6D4" strokeWidth={3} dot={{ r: 4, fill: "#7C3AED", stroke: "#06B6D4" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
