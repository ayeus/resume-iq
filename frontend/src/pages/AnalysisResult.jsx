import { useEffect, useMemo, useState } from "react";
import { Download, RefreshCcw, RotateCcw, Share2, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { jsPDF } from "jspdf";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { createAnalysisRequest, getAnalysisRequest } from "../api/analysisApi";
import ATSScoreRing from "../components/analysis/ATSScoreRing";
import ScoreBreakdown from "../components/analysis/ScoreBreakdown";
import SkillsPanel from "../components/analysis/SkillsPanel";
import SuggestionsPanel from "../components/analysis/SuggestionsPanel";
import Button from "../components/ui/Button";
import { useResumeStore } from "../store/resumeStore";
import { formatDate, gradeFromScore } from "../utils/formatters";

export default function AnalysisResult() {
  const navigate = useNavigate();
  const { analysisId } = useParams();
  const { currentAnalysis, setCurrentAnalysis } = useResumeStore();
  const [loading, setLoading] = useState(false);
  const analysis = currentAnalysis?.id === analysisId ? currentAnalysis : null;

  useEffect(() => {
    if (analysis || !analysisId) return;
    const load = async () => {
      const data = await getAnalysisRequest(analysisId);
      setCurrentAnalysis(data);
    };
    load();
  }, [analysis, analysisId, setCurrentAnalysis]);

  const activeAnalysis = analysis;
  const analysisType = activeAnalysis?.analysis_type || "jd_match";
  const isResumeOnly = analysisType === "resume_only";

  const downloadReport = () => {
    if (!activeAnalysis) return;
    const pdf = new jsPDF();
    pdf.setFontSize(22);
    pdf.text("Resume IQ Analysis Report", 20, 20);
    pdf.setFontSize(12);
    pdf.text(`Resume: ${activeAnalysis.resume?.label || activeAnalysis.resume?.filename || "Resume"}`, 20, 34);
    pdf.text(`Date: ${formatDate(activeAnalysis.created_at)}`, 20, 42);
    pdf.text(`Overall Score: ${Math.round(activeAnalysis.scores.overall)} (${gradeFromScore(activeAnalysis.scores.overall)})`, 20, 50);
    pdf.text("Suggestions:", 20, 64);
    activeAnalysis.suggestions.forEach((suggestion, index) => {
      pdf.text(`${index + 1}. ${suggestion}`, 20, 74 + index * 10, { maxWidth: 170 });
    });
    pdf.save("resume-iq-analysis-report.pdf");
  };

  const regenerate = async () => {
    if (!activeAnalysis?.resume?.id) return;
    setLoading(true);
    try {
      const next = await createAnalysisRequest({
        resume_id: activeAnalysis.resume.id,
        jd_text: isResumeOnly ? null : activeAnalysis.jd_text_snapshot,
        jd_id: isResumeOnly ? null : activeAnalysis.job_description?.id,
      });
      setCurrentAnalysis(next);
      toast.success("Suggestions refreshed");
      navigate(`/analysis/${next.id}`, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not refresh suggestions");
    } finally {
      setLoading(false);
    }
  };

  const metadata = useMemo(() => {
    if (!activeAnalysis) return null;
    return {
      resumeName: activeAnalysis.resume?.label || activeAnalysis.resume?.filename || "Resume",
      analyzedOn: formatDate(activeAnalysis.created_at),
      grade: gradeFromScore(activeAnalysis.scores?.overall || 0),
    };
  }, [activeAnalysis]);

  const resumeOnlyBreakdown = useMemo(() => {
    if (!isResumeOnly) return [];
    const scores = activeAnalysis?.resume_only_scores || {};
    return [
      { label: "Section Completeness", value: scores.section_completeness || 0 },
      { label: "Action Verbs", value: scores.action_verbs || 0 },
      { label: "Keyword Density", value: scores.keyword_density || 0 },
      { label: "Formatting Score", value: scores.formatting_score || 0 },
      { label: "Skills Presence", value: scores.skills_presence || 0 },
    ];
  }, [activeAnalysis, isResumeOnly]);

  if (!activeAnalysis) {
    return <div className="glass-panel p-6">Loading analysis...</div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
      <section className="glass-panel gradient-aurora grid gap-6 p-6 lg:grid-cols-[0.95fr_1.05fr]">
        <ATSScoreRing score={activeAnalysis.scores?.overall || 0} />
        <div className="flex flex-col justify-between p-2">
          <div>
            <p className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-cyan-300">
              <Sparkles className="h-4 w-4" />
              Analysis Summary
            </p>
            <h2 className="mt-3 font-display text-5xl font-semibold text-white">{metadata.resumeName}</h2>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-slate-300">Analyzed on {metadata.analyzedOn}</span>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-semibold text-violet-100">Grade {metadata.grade}</span>
            </div>
            <p className="mt-5 max-w-2xl text-slate-400">
              {isResumeOnly
                ? "Resume IQ reviewed your resume structure and writing quality to surface the fastest improvements before you tailor it to a specific job."
                : "Resume IQ found the strongest overlap in your role-relevant skills and experience, then combined that with keyword fit, semantic similarity, and ATS structure quality."}
            </p>
            {isResumeOnly ? (
              <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-4 text-sm text-cyan-50">
                <p>This is a general resume analysis. Run a JD Match Analysis to see how well your resume fits a specific job.</p>
                <div>
                  <Button variant="secondary" onClick={() => navigate("/upload", { state: { defaultTab: "jd-match" } })}>
                    Run JD Match Analysis
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={regenerate} disabled={loading}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Regenerate Suggestions
            </Button>
            <Button variant="secondary" onClick={downloadReport}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </Button>
            <Button variant="ghost">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate("/upload", isResumeOnly ? { state: { defaultTab: "jd-match" } } : undefined)}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {isResumeOnly ? "Run JD Match Analysis" : "Analyze Another JD"}
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        {isResumeOnly ? null : <SkillsPanel matchedSkills={activeAnalysis.matched_skills} missingSkills={activeAnalysis.missing_skills} />}
        {isResumeOnly ? (
          <div className="glass-panel p-5">
            <h3 className="mb-5 font-display text-xl font-semibold text-white">Score Breakdown</h3>
            <div className="space-y-4">
              {resumeOnlyBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-300">
                    <span>{item.label}</span>
                    <span className="text-white">{Math.round(item.value)}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/10">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(item.value, 100))}%` }} transition={{ duration: 0.7 }} className="h-full rounded-full gradient-primary" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ScoreBreakdown scores={activeAnalysis.scores} />
        )}
        <SuggestionsPanel suggestions={activeAnalysis.suggestions} />
      </section>
    </motion.div>
  );
}
