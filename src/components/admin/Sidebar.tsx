type MenuItem =
  | "dashboard"
  | "users"
  | "products"
  | "warehouse"
  | "categories"
  | "suppliers"
  | "inventories";

interface SidebarProps {
  activeMenu: MenuItem;
  onMenuChange: (menu: MenuItem) => void;
}

export default function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  const menuItems = [
    { key: "dashboard", icon: "📊", label: "Dashboard" },
    { key: "users", icon: "👤", label: "Người dùng" },
    { key: "categories", icon: "📂", label: "Danh mục" },
    { key: "suppliers", icon: "🏭", label: "Nhà cung cấp" },
    { key: "products", icon: "📦", label: "Sản phẩm" },
    { key: "warehouse", icon: "🏬", label: "Kho hàng" },
    { key: "inventories", icon: "📋", label: "Tồn kho" },
  ] as const;

  return (
    <div className="w-72 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-8 py-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center">
            <span className="text-white font-bold text-2xl">S</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SmartWarehouse</h1>
            <p className="text-xs text-gray-500">Quản lý kho thông minh</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="flex-1 px-4 py-8">
        <p className="text-xs font-semibold text-gray-500 px-4 mb-4">
          QUẢN LÝ CHUNG
        </p>

        <div className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => onMenuChange(item.key)}
              className={`w-full flex items-center gap-3 px-6 py-3.5 rounded-2xl text-left transition-all ${
                activeMenu === item.key
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
