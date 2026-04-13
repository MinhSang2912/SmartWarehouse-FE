import { useState, lazy, Suspense } from "react";
import Sidebar from "../components/admin/Sidebar";
import Header from "../components/admin/Header";

type MenuType =
  | "dashboard"
  | "users"
  | "products"
  | "warehouse"
  | "categories"
  | "suppliers"
  | "inventories";

const UserManagement = lazy(() => import("../feature/admin/UserManagement"));
const ProductManagement = lazy(
  () => import("../feature/admin/ProductManagement"),
);
const CategoryManagement = lazy(
  () => import("../feature/admin/CategoryManagement"),
);
const SupplierManagement = lazy(
  () => import("../feature/admin/SupplierManagement"),
);
const WarehouseManagement = lazy(
  () => import("../feature/admin/WarehouseManagement"),
);
const InventoryManagement = lazy(
  () => import("../feature/admin/InventoryManagement"),
);

export default function AdminHome() {
  const [activeMenu, setActiveMenu] = useState<MenuType>("dashboard");

  const titles: Record<MenuType, string> = {
    dashboard: "Tổng quan",
    users: "Quản lý người dùng",
    products: "Quản lý sản phẩm",
    warehouse: "Quản lý kho hàng",
    categories: "Quản lý danh mục",
    suppliers: "Quản lý nhà cung cấp",
    inventories: "Quản lý tồn kho",
  };

  const renderContent = () => {
    switch (activeMenu) {
      case "users":
        return <UserManagement />;
      case "products":
        return <ProductManagement />;
      case "categories":
        return <CategoryManagement />;
      case "suppliers":
        return <SupplierManagement />;
      case "warehouse":
        return <WarehouseManagement />;
      case "inventories":
        return <InventoryManagement />;
      case "dashboard":
        return (
          <div className="text-center py-12 text-gray-500">
            Chào mừng đến với Dashboard Tổng quan
          </div>
        );
      default:
        return (
          <div className="text-center py-12 text-gray-500">
            Tính năng đang được phát triển...
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex overflow-hidden">
      <Sidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={titles[activeMenu]} />

        <main className="flex-1 p-6 overflow-auto">
          <Suspense
            fallback={
              <div className="flex justify-center py-12">Đang tải...</div>
            }
          >
            {renderContent()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
