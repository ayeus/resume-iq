export default function ResumePreview({ text }) {
  return (
    <div className="glass-panel h-full p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-white">Extracted Text Preview</h3>
        <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Parsed</span>
      </div>
      <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap text-sm leading-6 text-slate-400">
        {text || "Upload a file to preview extracted resume text here."}
      </pre>
    </div>
  );
}
