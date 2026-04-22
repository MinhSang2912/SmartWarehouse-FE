import {
  LayoutDashboard,
  ClipboardCheck,
  Package,
  Tag,
  Truck,
  BarChart3,
  Users,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import type { ManagerMenuType } from "../../pages/Manager";

interface SidebarProps {
  activeMenu: ManagerMenuType;
  onMenuChange: (menu: ManagerMenuType) => void;
}

interface MenuItem {
  key: ManagerMenuType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

const menuGroups: { label: string; items: MenuItem[] }[] = [
  {
    label: "Tổng quan",
    items: [
      {
        key: "dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={16} />,
      },
    ],
  },
  {
    label: "Nghiệp vụ",
    items: [
      {
        key: "approve-receipts",
        label: "Duyệt phiếu",
        icon: <ClipboardCheck size={16} />,
      },
    ],
  },
  {
    label: "Danh mục",
    items: [
      { key: "products", label: "Sản phẩm", icon: <Package size={16} /> },
      { key: "categories", label: "Danh mục", icon: <Tag size={16} /> },
      { key: "suppliers", label: "Nhà cung cấp", icon: <Truck size={16} /> },
    ],
  },
  {
    label: "Báo cáo",
    items: [
      { key: "inventory", label: "Tồn kho", icon: <BarChart3 size={16} /> },
    ],
  },
  {
    label: "Nhân sự",
    items: [{ key: "staff", label: "Nhân viên", icon: <Users size={16} /> }],
  },
];

export default function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "MG";

  return (
    <div className="w-60 bg-white border-r border-gray-100 flex flex-col shrink-0 h-screen">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-700 flex items-center justify-center">
            <BarChart3 size={16} className="text-violet-100" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">
              SmartWarehouse
            </p>
            <p className="text-xs text-gray-400">Quản lý kho</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-4">
        {menuGroups.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-1">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <button
                  key={item.key}
                  onClick={() => onMenuChange(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    activeMenu === item.key
                      ? "bg-violet-50 text-violet-700 font-medium"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                  }`}
                >
                  <span
                    className={`shrink-0 ${activeMenu === item.key ? "text-violet-600" : "text-gray-400"}`}
                  >
                    {item.icon}
                  </span>
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-gray-100 space-y-2">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-gray-50">
          <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {initials}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-xs font-medium text-gray-800 truncate">
              {user?.username}
            </p>
            <p className="text-xs text-gray-400">Quản lý</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            title="Đăng xuất"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
