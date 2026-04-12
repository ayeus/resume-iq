import api from "./axios";

export const signupRequest = async (payload) => {
  const response = await api.post("/auth/signup", payload);
  return response.data.data;
};

export const loginRequest = async (payload) => {
  const response = await api.post("/auth/login", payload);
  return response.data.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data.data;
};
