import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, BarChart3, FileText, Rocket, Sparkles, TrendingUp, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { listResumesRequest } from "../api/resumeApi";
import { listAnalysesRequest } from "../api/analysisApi";
import { useAuthStore } from "../store/authStore";
import { useResumeStore } from "../store/resumeStore";
import ScoreTrendChart from "../components/analysis/ScoreTrendChart";
import Button from "../components/ui/Button";
import { formatDate } from "../utils/formatters";

const container = { animate: { transition: { staggerChildren: 0.07 } } };
const item = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { resumes, analysisHistory, setResumes, setHistory } = useResumeStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [resumeItems, analysisItems] = await Promise.all([listResumesRequest(), listAnalysesRequest()]);
        setResumes(resumeItems);
        setHistory(analysisItems);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [setHistory, setResumes]);

  const stats = useMemo(() => {
    const bestScore = analysisHistory.length ? Math.max(...analysisHistory.map((entry) => entry.overall_score)) : 0;
    const avgScore = analysisHistory.length ? analysisHistory.reduce((sum, entry) => sum + entry.overall_score, 0) / analysisHistory.length : 0;
    return [
      { label: "Total Resumes", value: resumes.length, icon: FileText, tone: "violet" },
      { label: "Best ATS Score", value: Math.round(bestScore) || "--", icon: TrendingUp, tone: "cyan" },
      { label: "Analyses Run", value: analysisHistory.length, icon: BarChart3, tone: "emerald" },
      { label: "Avg Score", value: Math.round(avgScore) || "--", icon: Sparkles, tone: "amber" },
    ];
  }, [analysisHistory, resumes.length]);

  const topSkills = [
    ["Python", 94],
    ["React", 88],
    ["MongoDB", 82],
    ["FastAPI", 78],
  ];

  return (
    <motion.div variants={container} initial="initial" animate="animate" className="space-y-8">
      <motion.section variants={item} className="glass-panel gradient-aurora p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">Command Center</p>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-5xl font-semibold text-white">Welcome back, <span className="gradient-text">{user?.name?.split(" ")[0] || "there"}.</span></h2>
            <p className="mt-4 max-w-2xl text-slate-400">Track resume performance, compare ATS trends, and push every job application with better NLP signal.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate("/upload")}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Resume
            </Button>
            <Button variant="secondary" onClick={() => navigate("/upload")}>
              New Analysis
            </Button>
          </div>
        </div>
      </motion.section>

      <motion.section variants={container} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <motion.div
            key={label}
            variants={item}
            whileHover={{ y: -4, scale: 1.01 }}
            className={`glass-panel p-5 transition ${tone === "violet" ? "hover:shadow-violet" : tone === "cyan" ? "hover:shadow-cyan" : tone === "emerald" ? "hover:shadow-[0_0_35px_rgba(16,185,129,0.18)]" : "hover:shadow-[0_0_35px_rgba(245,158,11,0.18)]"}`}
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone === "violet" ? "bg-primary/20 text-violet-200" : tone === "cyan" ? "bg-accent/20 text-cyan-200" : tone === "emerald" ? "bg-emerald-400/20 text-emerald-200" : "bg-amber-400/20 text-amber-200"}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-300">
                <ArrowUpRight className="h-3 w-3" />
                12% vs last week
              </span>
            </div>
            <p className="mt-6 font-display text-5xl font-semibold text-white">{value}</p>
            <p className="mt-2 text-sm text-slate-500">{label}</p>
          </motion.div>
        ))}
      </motion.section>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <motion.section variants={item} className="glass-panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-3xl font-semibold text-white">Recent Analyses</h3>
              <button onClick={() => navigate("/history")} className="text-sm font-semibold text-cyan-300 hover:text-white">View All &rarr;</button>
          </div>
          {analysisHistory.length ? (
            <div className="space-y-3">
              {analysisHistory.slice(0, 5).map((entry) => (
                <motion.button key={entry.id} whileHover={{ x: 4 }} onClick={() => navigate(`/analysis/${entry.id}`)} className="flex w-full items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-primary/40">
                  <div className="gradient-primary flex h-12 w-12 items-center justify-center rounded-full font-display font-semibold text-white">
                    {(entry.resume_label || "RI").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{entry.resume_label}</p>
                    <p className="truncate text-sm text-slate-500">{entry.jd_snippet || "General resume analysis"}</p>
                  </div>
                  <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400 md:inline-flex">{formatDate(entry.created_at)}</span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-cyan-300/70 font-display text-sm font-semibold text-white">
                    {Math.round(entry.overall_score)}
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-primary/40 p-10 text-center">
              <FileText className="mx-auto mb-4 h-10 w-10 text-violet-200" />
              <p className="font-display text-2xl font-semibold text-white">No analyses yet.</p>
              <p className="mt-2 text-slate-500">Upload your first resume and start building signal.</p>
              <Button className="mt-6" onClick={() => navigate("/upload")}>Upload your first resume</Button>
            </div>
          )}
          {loading ? <p className="mt-4 text-sm text-slate-500">Loading workspace...</p> : null}
        </motion.section>

        <motion.section variants={item} className="space-y-6">
          <div className="glass-panel p-6">
            <h3 className="font-display text-3xl font-semibold text-white">Top Skills</h3>
            <div className="mt-6 space-y-5">
              {topSkills.map(([skill, value], index) => (
                <div key={skill}>
                  <div className="mb-2 flex justify-between text-sm font-medium text-slate-300">
                    <span>{skill}</span>
                    <span>{value}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8, delay: index * 0.1 }} className="h-full rounded-full gradient-primary" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <motion.div whileHover={{ y: -4 }} className="animated-dash rounded-[32px] p-[2px]">
            <div className="rounded-[30px] bg-[#0D0D14] p-6 text-center">
              <div className="gradient-primary mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl glow-violet">
                <Rocket className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-display text-3xl font-semibold text-white">Analyze New Resume</h3>
              <p className="mt-3 text-sm leading-6 text-slate-500">Run NLP scoring and unlock tailored resume edits.</p>
              <Button className="mt-6 w-full" onClick={() => navigate("/upload")}>Start Analysis</Button>
            </div>
          </motion.div>
        </motion.section>
      </div>

      {analysisHistory.length ? <motion.div variants={item}><ScoreTrendChart data={analysisHistory} /></motion.div> : null}
    </motion.div>
  );
}
