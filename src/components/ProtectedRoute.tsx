import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import type { UserRole } from "../store/authStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  // Chưa đăng nhập → về login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Sai role → redirect về đúng trang của role đó
  if (!allowedRoles.includes(user.role)) {
    const roleRedirect: Record<UserRole, string> = {
      admin: "/admin",
      staff: "/staff",
      manager: "/manager",
    };
    return <Navigate to={roleRedirect[user.role]} replace />;
  }

  return <>{children}</>;
}
