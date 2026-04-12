import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      login: (token, user, refreshToken = null) =>
        set({
          accessToken: token,
          refreshToken,
          user,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
      setUser: (user) => set((state) => ({ ...state, user })),
      setAccessToken: (accessToken) => set((state) => ({ ...state, accessToken, isAuthenticated: Boolean(accessToken) })),
    }),
    {
      name: "resumeiq-auth",
    }
  )
);
