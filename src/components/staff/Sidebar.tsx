import { useAuthStore } from "../../store/authStore";
import {
  LayoutDashboard,
  ClipboardPlus,
  ClipboardMinus,
  Boxes,
  History,
  BellRing,
} from "lucide-react";

type MenuType =
  | "dashboard"
  | "import-receipt"
  | "export-receipt"
  | "inventory-tracking"
  | "receipt-history"
  | "stock-alerts";

interface SidebarProps {
  activeMenu: MenuType;
  onMenuChange: (menu: MenuType) => void;
}

interface MenuItem {
  key: MenuType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

const menuItems: MenuItem[] = [
  {
    key: "dashboard",
    label: "Tổng quan",
    icon: <LayoutDashboard size={16} />,
  },
  {
    key: "import-receipt",
    label: "Lập phiếu nhập kho",
    icon: <ClipboardPlus size={16} />,
  },
  {
    key: "export-receipt",
    label: "Lập phiếu xuất kho",
    icon: <ClipboardMinus size={16} />,
  },
  {
    key: "inventory-tracking",
    label: "Theo dõi tồn kho",
    icon: <Boxes size={16} />,
  },
  {
    key: "receipt-history",
    label: "Lịch sử phiếu",
    icon: <History size={16} />,
  },
  {
    key: "stock-alerts",
    label: "Thông báo hàng tồn kho",
    icon: <BellRing size={16} />,
  },
];

export default function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  // Lấy username trực tiếp từ Zustand store
  const { user } = useAuthStore();

  const displayName = user?.username || "Người dùng";

  return (
    <div className="w-60 bg-white shadow-md flex flex-col shrink-0 h-screen">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-700 flex items-center justify-center">
            <Boxes size={16} className="text-indigo-100" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">
              SmartWarehouse
            </p>
            <p className="text-xs text-gray-400">Nhân viên kho</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2">
          Chức năng
        </p>
        {menuItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onMenuChange(item.key)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              activeMenu === item.key
                ? "bg-indigo-50 text-indigo-700 font-medium"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
            }`}
          >
            <span
              className={`shrink-0 ${
                activeMenu === item.key ? "text-indigo-600" : "text-gray-400"
              }`}
            >
              {item.icon}
            </span>
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge !== undefined && (
              <span className="ml-auto bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* User info - LẤY TỪ ZUSTAND STORE */}
      <div className="px-3 py-3 border-t border-gray-100">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-gray-50">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            NV
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-medium text-gray-800 truncate">
              {displayName}
            </p>
            <p className="text-xs text-gray-400">Nhân viên kho</p>
          </div>
        </div>
      </div>
    </div>
  );
}
