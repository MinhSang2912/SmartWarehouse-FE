import { useState, lazy, Suspense } from "react";
import Sidebar from "../components/staff/Sidebar";
import Header from "../components/staff/Header";

type MenuType =
  | "dashboard"
  | "import-receipt"
  | "export-receipt"
  | "inventory-tracking"
  | "receipt-history"
  | "stock-alerts";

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

export default function StaffHome() {
  const [activeMenu, setActiveMenu] = useState<MenuType>("dashboard");

  const titles: Record<MenuType, string> = {
    dashboard: "Tổng quan",
    "import-receipt": "Lập phiếu nhập kho",
    "export-receipt": "Lập phiếu xuất kho",
    "inventory-tracking": "Theo dõi tồn kho",
    "receipt-history": "Lịch sử lập phiếu",
    "stock-alerts": "Thông báo hàng tồn kho",
  };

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
        return (
          <div className="text-center py-12 text-gray-500">
            Chào mừng đến với Dashboard Nhân viên kho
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
