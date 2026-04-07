import { create } from "zustand";
import { axiosClient } from "../api/axiosClient";

interface AuthState {
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("token"),

  login: async (username: string, password: string) => {
    try {
      const res = await axiosClient.post("/auth/login", { username, password });

      const token = res.data?.token;
      if (!token) throw new Error("Không nhận được token");

      localStorage.setItem("token", token);
      set({ token }); // ← quan trọng
      return true;
    } catch (err) {
      console.error("Login error:", err);
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ token: null });
  },
}));
