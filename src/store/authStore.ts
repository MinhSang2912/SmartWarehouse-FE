import { create } from "zustand";
import { persist } from "zustand/middleware";
import { axiosClient } from "../api/axiosClient";

export type UserRole = "admin" | "manager" | "staff";

interface User {
  id: number;
  username: string;
  role: UserRole;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<UserRole | null>;
  logout: () => void;
  isAuthenticated: () => boolean;
}

// Map roleId từ backend → role string dùng trong frontend
const roleMap: Record<number, UserRole> = {
  1: "admin",
  2: "manager",
  3: "staff",
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: async (
        username: string,
        password: string,
      ): Promise<UserRole | null> => {
        try {
          const response = await axiosClient.post("/auth/login", {
            username,
            password,
          });

          if (!response.data) return null;

          const data = response.data;

          // Cấu trúc response: { token, user: { id, username, roleId } }
          const roleId: number = data.user.roleId;
          const role = roleMap[roleId];

          if (!role) return null; // roleId không hợp lệ

          const user: User = {
            id: data.user.id,
            username: data.user.username,
            role,
          };

          set({ user, token: data.token });
          return role;
        } catch {
          return null;
        }
      },

      logout: () => {
        set({ user: null, token: null });
      },

      isAuthenticated: () => {
        return !!get().token && !!get().user;
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, token: state.token }),
    },
  ),
);
