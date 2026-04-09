import { Bell, Settings, User } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="bg-white px-6 py-4 shadow flex items-center justify-between">
      {/* Title */}
      <h1 className="text-xl font-semibold">{title}</h1>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-all active:scale-95"
      >
        Đăng xuất
      </button>
    </div>
  );
}
