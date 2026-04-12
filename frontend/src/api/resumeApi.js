import api from "./axios";

export const uploadResumeRequest = async (file, label, onUploadProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  if (label) {
    formData.append("label", label);
  }

  const response = await api.post("/resumes/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
  });
  return response.data.data;
};

export const listResumesRequest = async () => {
  const response = await api.get("/resumes");
  return response.data.data.items;
};

export const updateResumeRequest = async (resumeId, label) => {
  const response = await api.patch(`/resumes/${resumeId}`, { label });
  return response.data.data;
};

export const deleteResumeRequest = async (resumeId) => {
  const response = await api.delete(`/resumes/${resumeId}`);
  return response.data.data;
};
