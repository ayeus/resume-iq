import api from "./axios";

export const createAnalysisRequest = async (payload) => {
  const response = await api.post("/analyses", payload);
  return response.data.data;
};

export const listAnalysesRequest = async () => {
  const response = await api.get("/analyses");
  return response.data.data.items;
};

export const getAnalysisRequest = async (analysisId) => {
  const response = await api.get(`/analyses/${analysisId}`);
  return response.data.data;
};

export const compareAnalysisRequest = async (payload) => {
  const response = await api.post("/analyses/compare", payload);
  return response.data.data;
};
