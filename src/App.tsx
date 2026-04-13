import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import AdminHome from "./pages/Admin";
import StaffHome from "./pages/Staff";
// import ManagerHome from "./pages/Manager";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuthStore } from "./store/authStore";
import type { UserRole } from "./store/authStore";

function RootRedirect() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  if (!token || !user) return <Navigate to="/login" replace />;

  const roleRedirect: Record<UserRole, string> = {
    admin: "/admin",
    staff: "/staff",
    manager: "/manager",
  };

  return <Navigate to={roleRedirect[user.role]} replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Trang gốc → redirect theo role nếu đã đăng nhập */}
        <Route path="/" element={<RootRedirect />} />

        {/* Công khai */}
        <Route path="/login" element={<Login />} />

        {/* Admin */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminHome />
            </ProtectedRoute>
          }
        />

        {/* Staff */}
        <Route
          path="/staff/*"
          element={
            <ProtectedRoute allowedRoles={["staff"]}>
              <StaffHome />
            </ProtectedRoute>
          }
        />

        {/* Manager — bỏ comment khi có trang Manager */}
        {/* <Route
          path="/manager/*"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerHome />
            </ProtectedRoute>
          }
        /> */}

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
