import { useState, lazy, Suspense } from "react";
import Sidebar from "../components/staff/Sidebar";
import Header from "../components/staff/Header";

export type StaffMenuType =
  | "dashboard"
  | "import-receipt"
  | "export-receipt"
  | "inventory-tracking"
  | "receipt-history"
  | "stock-alerts";

const DashBoard = lazy(() => import("../feature/staff/Dashboard"));
const CreateImportReceipt = lazy(
  () => import("../feature/staff/CreateImportReceipt"),
);
const CreateExportReceipt = lazy(
  () => import("../feature/staff/CreateExportReceipt"),
);
const InventoryTracking = lazy(
  () => import("../feature/staff/InventoryTracking"),
);
const ReceiptHistory = lazy(() => import("../feature/staff/ReceiptHistory"));
const StockAlerts = lazy(() => import("../feature/staff/StockAlerts"));

const pageMeta: Record<StaffMenuType, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Tổng quan kho",
    subtitle: "Theo dõi tình hình nhập xuất và tồn kho trong ngày",
  },
  "import-receipt": {
    title: "Lập phiếu nhập kho",
    subtitle: "Tạo yêu cầu nhập hàng mới từ nhà cung cấp vào kho",
  },
  "export-receipt": {
    title: "Lập phiếu xuất kho",
    subtitle: "Tạo yêu cầu xuất hàng theo số lượng tồn thực tế",
  },
  "inventory-tracking": {
    title: "Theo dõi tồn kho",
    subtitle: "Tra cứu số lượng hàng tồn hiện tại theo từng kho",
  },
  "receipt-history": {
    title: "Lịch sử phiếu",
    subtitle: "Tra cứu phiếu nhập xuất và cập nhật trạng thái giao nhận",
  },
  "stock-alerts": {
    title: "Cảnh báo & Nhật ký kho",
    subtitle: "Theo dõi mặt hàng sắp hết và lịch sử biến động tồn kho",
  },
};

export default function StaffHome() {
  const [activeMenu, setActiveMenu] = useState<StaffMenuType>("dashboard");

  const renderContent = () => {
    switch (activeMenu) {
      case "import-receipt":
        return <CreateImportReceipt />;
      case "export-receipt":
        return <CreateExportReceipt />;
      case "inventory-tracking":
        return <InventoryTracking />;
      case "receipt-history":
        return <ReceiptHistory />;
      case "stock-alerts":
        return <StockAlerts />;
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
                  <div className="w-5 h-5 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mr-3" />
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
