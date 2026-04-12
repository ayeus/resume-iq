import { Download, Pencil, Trash2, WandSparkles } from "lucide-react";
import Button from "../ui/Button";

export default function ResumeCard({
  resume,
  lastScore,
  editableLabel,
  onLabelChange,
  onRename,
  onDelete,
  onAnalyze,
}) {
  return (
    <div className="glass-panel flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-violet">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{resume.filename}</p>
          <input
            value={editableLabel}
            onChange={(event) => onLabelChange(event.target.value)}
            className="mt-1 w-full bg-transparent font-display text-xl font-semibold text-white outline-none"
          />
        </div>
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">ATS</p>
          <p className="text-lg font-bold text-white">{lastScore ?? "--"}</p>
        </div>
      </div>
      <p className="mb-6 text-sm text-slate-500">Uploaded {new Date(resume.created_at).toLocaleDateString()}</p>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button onClick={onAnalyze}>
          <WandSparkles className="mr-2 h-4 w-4" />
          Analyze
        </Button>
        <a href={resume.original_file_url} target="_blank" rel="noreferrer">
          <Button variant="secondary" className="w-full">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        </a>
        <Button variant="ghost" onClick={onRename}>
          <Pencil className="mr-2 h-4 w-4" />
          Rename
        </Button>
        <Button variant="danger" onClick={onDelete}>
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>
    </div>
  );
}
