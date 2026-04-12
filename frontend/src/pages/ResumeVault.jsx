import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { deleteResumeRequest, listResumesRequest, updateResumeRequest } from "../api/resumeApi";
import { listAnalysesRequest } from "../api/analysisApi";
import ResumeCard from "../components/resume/ResumeCard";
import Modal from "../components/ui/Modal";

export default function ResumeVault() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [labels, setLabels] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [resumeItems, analysisItems] = await Promise.all([listResumesRequest(), listAnalysesRequest()]);
      setResumes(resumeItems);
      setAnalyses(analysisItems);
      setLabels(
        resumeItems.reduce((accumulator, resume) => {
          accumulator[resume.id] = resume.label || resume.filename;
          return accumulator;
        }, {})
      );
    };
    load();
  }, []);

  const latestScores = useMemo(
    () =>
      analyses.reduce((accumulator, analysis) => {
        if (!accumulator[analysis.resume_label]) {
          accumulator[analysis.resume_label] = Math.round(analysis.overall_score);
        }
        return accumulator;
      }, {}),
    [analyses]
  );

  const saveLabel = async (resumeId) => {
    const updated = await updateResumeRequest(resumeId, labels[resumeId]);
    setResumes((current) => current.map((resume) => (resume.id === resumeId ? updated : resume)));
    toast.success("Resume renamed");
  };

  const deleteResume = async () => {
    if (!deleteTarget) return;
    await deleteResumeRequest(deleteTarget.id);
    setResumes((current) => current.filter((resume) => resume.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("Resume deleted");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Vault</p>
        <h2 className="mt-2 font-display text-5xl font-semibold text-white">Resume versions you can compare, refine, and reuse.</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {resumes.map((resume) => (
          <ResumeCard
            key={resume.id}
            resume={resume}
            lastScore={latestScores[resume.label || resume.filename]}
            editableLabel={labels[resume.id] || ""}
            onLabelChange={(value) => setLabels((current) => ({ ...current, [resume.id]: value }))}
            onRename={() => saveLabel(resume.id)}
            onDelete={() => setDeleteTarget(resume)}
            onAnalyze={() => navigate("/upload", { state: { existingResume: resume } })}
          />
        ))}
      </div>
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        onClose={() => setDeleteTarget(null)}
        footer={
          <div className="flex justify-end gap-3">
            <button className="rounded-2xl border border-white/10 px-4 py-3 text-slate-300" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button className="rounded-2xl bg-rose-600 px-4 py-3 font-semibold text-white" onClick={deleteResume}>
              Delete
            </button>
          </div>
        }
      >
        <p className="text-slate-400">This will soft-delete {deleteTarget?.label || deleteTarget?.filename} from your vault.</p>
      </Modal>
    </motion.div>
  );
}
