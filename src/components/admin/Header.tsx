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

      {/* Actions */}
      <div className="flex items-center gap-4">
        {/* Người dùng */}
        <button className="p-2 rounded-full hover:bg-gray-100">
          <User size={20} />
        </button>

        {/* Thông báo */}
        <button className="p-2 rounded-full hover:bg-gray-100 relative">
          <Bell size={20} />
          {/* Badge */}
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
            3
          </span>
        </button>

        {/* Cài đặt */}
        <button className="p-2 rounded-full hover:bg-gray-100">
          <Settings size={20} />
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-all active:scale-95"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
