import {
  LayoutDashboard,
  Users,
  FolderTree,
  Truck,
  Package,
  Warehouse,
  Boxes,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import type { AdminMenuType } from "../../pages/Admin";

interface SidebarProps {
  activeMenu: AdminMenuType;
  onMenuChange: (menu: AdminMenuType) => void;
}

interface NavGroup {
  label: string;
  items: { key: AdminMenuType; label: string; icon: React.ReactNode }[];
}

const navGroups: NavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      {
        key: "dashboard",
        label: "Tổng quan",
        icon: <LayoutDashboard size={18} />,
      },
    ],
  },
  {
    label: "Danh mục & Hàng hóa",
    items: [
      { key: "products", label: "Sản phẩm", icon: <Package size={18} /> },
      {
        key: "categories",
        label: "Danh mục",
        icon: <FolderTree size={18} />,
      },
      { key: "suppliers", label: "Nhà cung cấp", icon: <Truck size={18} /> },
    ],
  },
  {
    label: "Kho bãi & Hệ thống",
    items: [
      { key: "warehouse", label: "Kho hàng", icon: <Warehouse size={18} /> },
      { key: "inventories", label: "Tồn kho", icon: <Boxes size={18} /> },
      { key: "users", label: "Tài khoản", icon: <Users size={18} /> },
    ],
  },
];

export default function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.username || "admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col shrink-0 h-screen">
      {/* Thương hiệu */}
      <div className="h-16 px-5 border-b border-slate-100 flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-600/20 shrink-0">
          <Boxes size={18} className="text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-slate-900 tracking-tight truncate">
            SmartWarehouse
          </h1>
          <p className="text-xs text-slate-400 truncate">Quản trị hệ thống</p>
        </div>
      </div>

      {/* Điều hướng */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = activeMenu === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => onMenuChange(item.key)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    }`}
                  >
                    <span
                      className={`shrink-0 ${
                        isActive ? "text-blue-600" : "text-slate-400"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Thông tin người dùng */}
      <div className="p-3 border-t border-slate-100 shrink-0">
        <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-slate-50/80 border border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-slate-400 truncate">Quản trị viên</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Đăng xuất"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
