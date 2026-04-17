import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const today = new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 shrink-0">
      <h1 className="flex-1 text-base font-semibold text-gray-800">
        Trang Nhân Viên
      </h1>
      <span className="text-xs text-gray-400 hidden sm:block">{today}</span>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-all active:scale-95"
      >
        Đăng xuất
      </button>
    </header>
  );
}
