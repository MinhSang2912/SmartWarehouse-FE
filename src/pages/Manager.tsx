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

const pageMeta: Record<ManagerMenuType, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Tổng quan kho",
    subtitle: "Theo dõi hoạt động nhập xuất và tình trạng hàng tồn",
  },
  "approve-receipts": {
    title: "Phê duyệt phiếu",
    subtitle: "Kiểm tra và duyệt các phiếu nhập kho, xuất kho từ nhân viên",
  },
  products: {
    title: "Danh sách sản phẩm",
    subtitle: "Quản lý thông tin hàng hóa và ngưỡng tồn tối thiểu",
  },
  categories: {
    title: "Danh mục sản phẩm",
    subtitle: "Phân nhóm hàng hóa theo danh mục",
  },
  suppliers: {
    title: "Nhà cung cấp",
    subtitle: "Quản lý thông tin các đối tác cung cấp hàng",
  },
  inventory: {
    title: "Báo cáo tồn kho",
    subtitle: "Theo dõi và điều chỉnh số lượng tồn kho theo từng kho",
  },
  staff: {
    title: "Quản lý nhân sự",
    subtitle: "Danh sách quản lý và nhân viên vận hành kho",
  },
};

export default function ManagerHome() {
  const [activeMenu, setActiveMenu] = useState<ManagerMenuType>("dashboard");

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
        return <Dashboard />;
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
                  <div className="w-5 h-5 border-2 border-slate-200 border-t-violet-600 rounded-full animate-spin mr-3" />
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
