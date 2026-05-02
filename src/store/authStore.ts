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
  login: (username: string, password: string) => Promise<UserRole>;
  logout: () => void;
  isAuthenticated: () => boolean;
}

// Map roleId từ backend sang role string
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

      login: async (username: string, password: string): Promise<UserRole> => {
        try {
          const response = await axiosClient.post("/auth/login", {
            username,
            password,
          });

          const data = response.data;

          if (!data?.token || !data?.user) {
            throw new Error("Thông tin đăng nhập không hợp lệ");
          }

          const roleId: number = data.user.roleId;
          const role = roleMap[roleId];

          if (!role) {
            throw new Error("Vai trò người dùng không hợp lệ");
          }

          const user: User = {
            id: data.user.id,
            username: data.user.username,
            role,
          };

          set({ user, token: data.token });
          return role;
        } catch (error: any) {
          // Truyền lỗi từ backend ra ngoài để component hiển thị
          if (error.response?.data?.message) {
            throw new Error(error.response.data.message);
          }
          if (error.response?.data) {
            throw new Error(error.response.data);
          }
          throw error;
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
