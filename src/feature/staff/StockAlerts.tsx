import { useState, useEffect } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { inventoryApi, inventoryLogApi } from "../../api/InventoryApi";

interface StockAlert {
  id: string;
  type: "low-stock" | "log";
  level?: "critical" | "warning";
  title: string;
  description: string;
  time: string; // Text hiển thị cho người dùng
  timestamp: string; // Dùng để sắp xếp (ISO string)
  quantity?: number;
  actionType?: "Import" | "Export";
  createdBy?: string;
  code?: string;
}

export default function StockAlerts() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 5;

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);

    try {
      const [invRes, logRes] = await Promise.all([
        inventoryApi.getInventories(),
        inventoryLogApi.getLogs(),
      ]);

      const inventories = invRes.data || invRes || [];
      const logs = logRes.data || logRes || [];

      // ==================== CẢNH BÁO TỒN KHO THẤP ====================
      const lowStockAlerts: StockAlert[] = inventories
        .filter((inv: any) => {
          const qty = inv.quantity ?? 0;
          const min = inv.minQuantity ?? 0;
          const isActive = inv.productIsActive ?? true;
          return isActive && min > 0 && qty < min;
        })
        .map((inv: any) => {
          const qty = inv.quantity ?? 0;
          const min = inv.minQuantity ?? 0;
          const name = inv.productName || "Sản phẩm";
          const warehouse = inv.warehouseName || "";
          const isCritical = qty <= 0 || qty < min * 0.5;

          return {
            id: `low-${inv.productId || Date.now()}`,
            type: "low-stock",
            level: isCritical ? "critical" : "warning",
            title: `${name} — ${isCritical ? "Tồn kho cực thấp" : "Sắp hết hàng"}`,
            description: `Tồn kho hiện tại: ${qty.toLocaleString()} — dưới mức tối thiểu ${min.toLocaleString()}${warehouse ? ` (${warehouse})` : ""}. Cần lập phiếu nhập.`,
            time: "Vừa cập nhật",
            timestamp: new Date().toISOString(), // Low stock luôn coi là mới nhất
            quantity: qty,
          };
        });

      // ==================== LỊCH SỬ LOG (quan trọng: lấy createdAt) ====================
      const logAlerts: StockAlert[] = logs.map((log: any, index: number) => {
        const isImport =
          log.type === "Import" || log.action?.toLowerCase().includes("import");
        const quantity = log.quantity ?? 0;

        const safeId =
          log.id != null
            ? `log-${log.id}`
            : log.code != null
              ? `log-code-${log.code}`
              : `log-temp-${index}`;

        const createdAt = log.createdAt || new Date().toISOString();

        return {
          id: safeId,
          type: "log",
          title: log.code || "Cập nhật kho",
          description: log.description || log.detail || log.note || "",
          time: createdAt
            ? new Date(createdAt).toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
          timestamp: createdAt, // ← Dùng createdAt để sắp xếp
          quantity,
          actionType: isImport ? "Import" : "Export",
          createdBy: log.userName || log.username || "—",
          code: log.code,
        };
      });

      // ==================== GỘP + SẮP XẾP THEO createdAt (MỚI NHẤT LÊN TRÊN) ====================
      const allAlerts = [...lowStockAlerts, ...logAlerts].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );

      setAlerts(allAlerts);
      setCurrentPage(1);
    } catch (err: any) {
      console.error(err);
      setError("❌ " + (err.response?.data?.message || "Lỗi tải thông báo"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const totalPages = Math.ceil(alerts.length / PAGE_SIZE);
  const paginatedAlerts = alerts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const getIcon = (alert: StockAlert) => {
    if (alert.type === "low-stock")
      return <AlertTriangle size={18} className="text-amber-600" />;
    if (alert.actionType === "Import")
      return <ArrowDown size={18} className="text-green-600" />;
    return <ArrowUp size={18} className="text-red-600" />;
  };

  const getContainerClass = (alert: StockAlert) => {
    if (alert.type === "low-stock") {
      return alert.level === "critical"
        ? "bg-red-50 border-red-200"
        : "bg-amber-50 border-amber-200";
    }
    return "bg-white border-gray-200 hover:bg-gray-50";
  };

  return (
    <div className="max-w-3xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Thông báo hàng tồn kho
          </h2>
          <p className="text-sm text-gray-400">
            Cảnh báo tồn kho và lịch sử nhập/xuất
          </p>
        </div>
        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          Đang tải thông báo...
        </div>
      ) : alerts.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-400">
          Không có thông báo nào
        </div>
      ) : (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {paginatedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex gap-4 p-4 rounded-xl border ${getContainerClass(alert)} min-h-[140px] flex-col`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="mt-1">{getIcon(alert)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <p className="font-medium text-gray-900">{alert.title}</p>
                      {alert.quantity !== undefined && (
                        <span
                          className={`font-semibold text-sm ${
                            alert.actionType === "Import"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {alert.actionType === "Import" ? "+" : ""}
                          {alert.quantity.toLocaleString()}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {alert.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
                  <span>{alert.time}</span>
                  <div className="flex items-center gap-4">
                    {alert.createdBy && <span>• {alert.createdBy}</span>}
                    {alert.code && (
                      <span className="font-mono">• {alert.code}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm bg-white">
              <p className="text-gray-500">
                Trang{" "}
                <span className="font-medium text-gray-700">{currentPage}</span>{" "}
                / {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} />
                  Trước
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Sau
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
