import { useState, lazy, Suspense } from "react";
import Sidebar from "../components/admin/Sidebar";
import Header from "../components/admin/Header";

export type AdminMenuType =
  | "dashboard"
  | "users"
  | "products"
  | "warehouse"
  | "categories"
  | "suppliers"
  | "inventories";

const DashBoard = lazy(() => import("../feature/admin/Dashboard"));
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

const pageMeta: Record<AdminMenuType, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Tổng quan hệ thống",
    subtitle: "Theo dõi tình hình nhập xuất và tồn kho trên toàn hệ thống",
  },
  users: {
    title: "Quản lý tài khoản",
    subtitle: "Danh sách và phân quyền người dùng trong hệ thống",
  },
  categories: {
    title: "Danh mục sản phẩm",
    subtitle: "Phân nhóm hàng hóa phục vụ quản lý và tra cứu",
  },
  suppliers: {
    title: "Nhà cung cấp",
    subtitle: "Quản lý thông tin các đối tác cung ứng hàng hóa",
  },
  products: {
    title: "Danh sách sản phẩm",
    subtitle: "Quản lý thông tin, đơn giá và ngưỡng tồn kho tối thiểu",
  },
  warehouse: {
    title: "Quản lý kho hàng",
    subtitle: "Theo dõi địa chỉ, sức chứa và tình trạng từng kho",
  },
  inventories: {
    title: "Quản lý tồn kho",
    subtitle: "Kiểm soát số lượng hàng tồn thực tế tại các kho",
  },
};

export default function AdminHome() {
  const [activeMenu, setActiveMenu] = useState<AdminMenuType>("dashboard");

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
      default:
        return <DashBoard />;
    }
  };

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden">
      <Sidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          title={pageMeta[activeMenu].title}
          subtitle={pageMeta[activeMenu].subtitle}
        />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Suspense
              fallback={
                <div className="flex items-center justify-center py-20 text-sm text-slate-400">
                  <div className="w-5 h-5 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin mr-3" />
                  Đang tải nội dung...
                </div>
              }
            >
              {renderContent()}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
