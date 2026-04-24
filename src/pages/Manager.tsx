import { useState, lazy, Suspense } from "react";
import Sidebar from "../components/manager/Sidebar";
import Header from "../components/manager/Header";

export type ManagerMenuType =
  | "dashboard"
  | "approve-receipts"
  | "products"
  | "categories"
  | "suppliers"
  | "inventory"
  | "staff";

const Dashboard = lazy(() => import("../feature/manager/Dashboard"));
const ApproveReceipts = lazy(
  () => import("../feature/manager/ApproveReceipts"),
);
const ProductManagement = lazy(
  () => import("../feature/manager/ProductManagement"),
);
const CategoryManagement = lazy(
  () => import("../feature/manager/CategoryManagement"),
);
const SupplierManagement = lazy(
  () => import("../feature/manager/SupplierManagement"),
);
const InventoryManagement = lazy(
  () => import("../feature/manager/InventoryManagement"),
);
const StaffManagement = lazy(
  () => import("../feature/manager/StaffManagement"),
);

export default function ManagerHome() {
  const [activeMenu, setActiveMenu] = useState<ManagerMenuType>("dashboard");

  // const titles: Record<ManagerMenuType, string> = {
  //   dashboard: "Tổng quan",
  //   "approve-receipts": "Duyệt phiếu nhập / xuất",
  //   products: "Quản lý sản phẩm",
  //   categories: "Quản lý danh mục",
  //   suppliers: "Quản lý nhà cung cấp",
  //   inventory: "Báo cáo & Tồn kho",
  //   staff: "Quản lý nhân viên",
  // };

  const renderContent = () => {
    switch (activeMenu) {
      case "dashboard":
        return <Dashboard />;
      case "approve-receipts":
        return <ApproveReceipts />;
      case "products":
        return <ProductManagement />;
      case "categories":
        return <CategoryManagement />;
      case "suppliers":
        return <SupplierManagement />;
      case "inventory":
        return <InventoryManagement />;
      case "staff":
        return <StaffManagement />;
      default:
        return (
          <div className="text-center py-12 text-gray-400 text-sm">
            Tính năng đang được phát triển...
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex overflow-hidden">
      <Sidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <Suspense
            fallback={
              <div className="flex justify-center py-12 text-gray-400 text-sm">
                Đang tải...
              </div>
            }
          >
            {renderContent()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
