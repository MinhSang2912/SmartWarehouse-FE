import {
  LayoutDashboard,
  ClipboardCheck,
  Package,
  FolderTree,
  Truck,
  Boxes,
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
    label: "Điều hành kho",
    items: [
      {
        key: "dashboard",
        label: "Tổng quan",
        icon: <LayoutDashboard size={18} />,
      },
      {
        key: "approve-receipts",
        label: "Phê duyệt phiếu",
        icon: <ClipboardCheck size={18} />,
      },
      {
        key: "inventory",
        label: "Báo cáo tồn kho",
        icon: <Boxes size={18} />,
      },
    ],
  },
  {
    label: "Danh mục & Đối tác",
    items: [
      { key: "products", label: "Sản phẩm", icon: <Package size={18} /> },
      { key: "categories", label: "Danh mục", icon: <FolderTree size={18} /> },
      { key: "suppliers", label: "Nhà cung cấp", icon: <Truck size={18} /> },
    ],
  },
  {
    label: "Nhân sự",
    items: [{ key: "staff", label: "Nhân viên kho", icon: <Users size={18} /> }],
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

  const displayName = user?.username || "Quản lý";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col shrink-0 h-screen">
      {/* Thương hiệu */}
      <div className="h-16 px-5 border-b border-slate-100 flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center shadow-sm shadow-violet-600/20 shrink-0">
          <Boxes size={18} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 tracking-tight truncate">
            SmartWarehouse
          </p>
          <p className="text-xs text-slate-400 truncate">Quản lý kho</p>
        </div>
      </div>

      {/* Điều hướng */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto space-y-6">
        {menuGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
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
                        ? "bg-violet-50 text-violet-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    }`}
                  >
                    <span
                      className={`shrink-0 ${
                        isActive ? "text-violet-600" : "text-slate-400"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="flex-1 text-left truncate">
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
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
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800 truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-slate-400 truncate">Quản lý kho</p>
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
