import Badge from "../ui/Badge";

export default function SkillsPanel({ matchedSkills = [], missingSkills = [] }) {
  const matchPercentage = matchedSkills.length + missingSkills.length
    ? Math.round((matchedSkills.length / (matchedSkills.length + missingSkills.length)) * 100)
    : 0;

  return (
    <div className="glass-panel p-5">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-xl font-semibold text-white">Skills Match</h3>
        <Badge tone={matchPercentage > 75 ? "success" : matchPercentage >= 50 ? "warning" : "danger"}>
          {matchPercentage}% fit
        </Badge>
      </div>
      <div className="space-y-5">
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-300">Matched Skills</p>
          <div className="flex flex-wrap gap-2">
            {matchedSkills.length ? matchedSkills.map((skill) => <Badge key={skill} tone="success">{skill}</Badge>) : <p className="text-sm text-slate-500">No strong overlaps found yet.</p>}
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-slate-300">Missing Skills</p>
          <div className="flex flex-wrap gap-2">
            {missingSkills.length ? missingSkills.map((skill) => <Badge key={skill} tone="danger">{skill}</Badge>) : <p className="text-sm text-slate-500">No major gaps detected.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
