import { create } from "zustand";

export const useResumeStore = create((set) => ({
  resumes: [],
  currentAnalysis: null,
  analysisHistory: [],
  setResumes: (resumes) => set({ resumes }),
  setCurrentAnalysis: (currentAnalysis) => set({ currentAnalysis }),
  setHistory: (analysisHistory) => set({ analysisHistory }),
}));
