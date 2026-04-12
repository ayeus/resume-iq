export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "--";

export const gradeFromScore = (score = 0) => {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  if (score >= 40) return "D";
  return "F";
};

export const scoreColor = (score = 0) => {
  if (score > 75) return "text-emerald-600";
  if (score >= 50) return "text-amber-500";
  return "text-rose-600";
};

export const shortText = (text = "", limit = 90) =>
  text.length > limit ? `${text.slice(0, limit)}...` : text;
