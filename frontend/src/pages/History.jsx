import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText } from "lucide-react";
import { motion } from "framer-motion";
import { listAnalysesRequest } from "../api/analysisApi";
import ScoreTrendChart from "../components/analysis/ScoreTrendChart";
import { formatDate } from "../utils/formatters";

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const items = await listAnalysesRequest();
      setHistory(items);
    };
    load();
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">History</p>
        <h2 className="mt-2 font-display text-5xl font-semibold text-white">See how each resume-to-role match changed over time.</h2>
      </div>
      <ScoreTrendChart data={history} />
      <div className="glass-panel p-5">
        <table className="min-w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="pb-3">Resume</th>
              <th className="pb-3">JD Snippet</th>
              <th className="pb-3">Overall Score</th>
              <th className="pb-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id} className="cursor-pointer border-t border-white/10 transition hover:bg-white/[0.03]" onClick={() => navigate(`/analysis/${item.id}`)}>
                <td className="py-4 font-medium text-white"><FileText className="mr-2 inline h-4 w-4 text-violet-200" />{item.resume_label}</td>
                <td className="py-4 text-slate-500">{item.jd_snippet}</td>
                <td className="py-4 font-semibold text-cyan-200">{Math.round(item.overall_score)}</td>
                <td className="py-4 text-slate-500">{formatDate(item.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
