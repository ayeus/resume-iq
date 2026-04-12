import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brain, Info, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import { createAnalysisRequest } from "../api/analysisApi";
import ResumeUploader from "../components/resume/ResumeUploader";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import { useResumeStore } from "../store/resumeStore";

const TAB_OPTIONS = [
  { id: "resume-only", label: "Resume Analysis" },
  { id: "jd-match", label: "JD Match Analysis" },
];

const getInitialTab = (state) => {
  if (state?.defaultTab === "jd-match") return "jd-match";
  if (state?.jdText) return "jd-match";
  return "resume-only";
};

export default function UploadResume() {
  const location = useLocation();
  const navigate = useNavigate();
  const setCurrentAnalysis = useResumeStore((state) => state.setCurrentAnalysis);
  const [activeTab, setActiveTab] = useState(() => getInitialTab(location.state));
  const [selectedResume, setSelectedResume] = useState(location.state?.existingResume || null);
  const [jdText, setJdText] = useState(location.state?.jdText || "");
  const [selectedJdId, setSelectedJdId] = useState("");
  const [savedJds, setSavedJds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploaderKey, setUploaderKey] = useState(0);

  useEffect(() => {
    const loadJds = async () => {
      try {
        const response = await api.get("/jds");
        setSavedJds(response.data.data.items || []);
      } catch (error) {
        console.error(error);
      }
    };

    loadJds();
  }, []);

  useEffect(() => {
    const nextTab = getInitialTab(location.state);
    setActiveTab(nextTab);
    setSelectedResume(location.state?.existingResume || null);
    setJdText(location.state?.jdText || "");
    setSelectedJdId("");
    setUploaderKey((current) => current + 1);
  }, [location.state]);

  const canAnalyze = useMemo(() => {
    if (!selectedResume?.id) return false;
    if (activeTab === "resume-only") return true;
    return Boolean(jdText.trim());
  }, [activeTab, jdText, selectedResume]);

  const resetFormState = () => {
    setSelectedResume(null);
    setJdText("");
    setSelectedJdId("");
    setUploaderKey((current) => current + 1);
  };

  const switchTab = (tabId) => {
    if (tabId === activeTab) return;
    setActiveTab(tabId);
    resetFormState();
  };

  const analyzeNow = async () => {
    if (!canAnalyze) return;
    setLoading(true);
    try {
      const payload =
        activeTab === "resume-only"
          ? { resume_id: selectedResume.id, jd_text: null, jd_id: null }
          : { resume_id: selectedResume.id, jd_text: jdText, jd_id: selectedJdId || null };
      const analysis = await createAnalysisRequest(payload);
      setCurrentAnalysis(analysis);
      toast.success("Analysis ready");
      navigate(`/analysis/${analysis.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const renderResumePanel = () => (
    <div className="space-y-5">
      {selectedResume ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-panel flex items-center justify-between p-5">
          <div>
            <p className="text-sm text-slate-500">Using resume</p>
            <p className="font-display text-2xl font-semibold text-white">{selectedResume.label || selectedResume.filename}</p>
          </div>
          <Button variant="secondary" onClick={resetFormState}>
            Replace Resume
          </Button>
        </motion.div>
      ) : null}
      {!selectedResume ? <ResumeUploader key={uploaderKey} onUploaded={setSelectedResume} /> : null}
    </div>
  );

  const renderResumeOnlyPanel = () => (
    <div className="glass-panel flex flex-col justify-between p-6">
      <div>
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">General Resume Analysis</p>
        <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-white">Analyze your resume on its own</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
          Get a broad quality check focused on section completeness, action verbs, keyword density, formatting, and skills presence.
        </p>
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm font-semibold text-slate-200">What you will see</p>
          <div className="mt-3 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
            {["Section Completeness", "Action Verbs", "Keyword Density", "Formatting Score", "Skills Presence"].map((label) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 last:sm:col-span-2">{label}</div>
            ))}
          </div>
        </div>
      </div>

      <Button className="mt-6 w-full" disabled={!canAnalyze || loading} onClick={analyzeNow}>
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Spinner className="h-4 w-4" />
            Analyzing...
          </span>
        ) : (
          <>
            <Brain className="mr-2 h-4 w-4" />
            Run NLP Analysis
          </>
        )}
      </Button>
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-semibold text-slate-400">
        <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1">● TF-IDF</span>
        <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1">● NER</span>
        <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1">● Word2Vec</span>
      </div>
    </div>
  );

  const renderJdPanel = () => (
    <div className="glass-panel p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-white">
          Job Description <span className="text-sm font-normal text-slate-500">(Optional)</span>
          <Info className="h-4 w-4 text-cyan-300" />
        </h2>
        <span className="text-sm text-slate-500">{jdText.length} characters</span>
      </div>

      <label className="mb-4 block">
        <span className="mb-2 block text-sm font-semibold text-slate-300">Select saved JD</span>
        <select
          className="w-full rounded-xl border border-white/10 bg-[#0F0F1A] px-4 py-3 text-sm text-white outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/30"
          onChange={(event) => {
            const value = event.target.value;
            setSelectedJdId(value);
            const selected = savedJds.find((entry) => entry.id === value);
            if (selected) setJdText(selected.raw_text);
          }}
          value={selectedJdId}
        >
          <option value="">Choose from JD Library</option>
          {savedJds.map((jd) => (
            <option key={jd.id} value={jd.id}>{jd.label}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-300">Paste JD text</span>
        <textarea
          value={jdText}
          onChange={(event) => {
            setJdText(event.target.value);
            if (selectedJdId) setSelectedJdId("");
          }}
          className="min-h-[360px] w-full rounded-3xl border border-white/10 bg-[#0F0F1A] px-4 py-4 text-sm leading-7 text-white outline-none placeholder:text-slate-600 focus:border-primary/70 focus:ring-2 focus:ring-primary/30"
          placeholder="Paste job description for TF-IDF matching, keyword gap analysis..."
        />
      </label>

      <Button className="mt-6 w-full" disabled={!canAnalyze || loading} onClick={analyzeNow}>
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Spinner className="h-4 w-4" />
            Analyzing...
          </span>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Analyze Against JD
          </>
        )}
      </Button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">Upload</p>
        <h2 className="mt-2 font-display text-5xl font-semibold text-white">Run the <span className="gradient-text">NLP pipeline</span></h2>
      </div>

      <div className="glass-panel p-2">
        <div className="flex flex-wrap gap-2">
          {TAB_OPTIONS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab.id ? "gradient-primary text-white shadow-violet" : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/40 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        {renderResumePanel()}
        {activeTab === "resume-only" ? renderResumeOnlyPanel() : renderJdPanel()}
      </div>
    </motion.div>
  );
}
