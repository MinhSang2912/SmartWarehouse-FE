import { useState, useEffect } from "react";
import { AlertTriangle, Info, CheckCheck, RefreshCw } from "lucide-react";
import { inventoryApi, inventoryLogApi } from "../../api/InventoryApi";

type AlertLevel = "critical" | "warning" | "info";

interface StockAlert {
  id: number | string;
  level: AlertLevel;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

const alertConfig: Record<
  AlertLevel,
  {
    icon: React.ReactNode;
    containerClass: string;
    iconClass: string;
  }
> = {
  critical: {
    icon: <AlertTriangle size={15} />,
    containerClass: "border-amber-200 bg-amber-50",
    iconClass: "bg-amber-100 text-amber-700",
  },
  warning: {
    icon: <AlertTriangle size={15} />,
    containerClass: "border-orange-200 bg-orange-50",
    iconClass: "bg-orange-100 text-orange-700",
  },
  info: {
    icon: <Info size={15} />,
    containerClass: "border-gray-200 bg-white",
    iconClass: "bg-blue-50 text-blue-600",
  },
};

function buildAlertsFromInventory(inventories: any[]): StockAlert[] {
  return inventories
    .filter((inv: any) => {
      const qty = inv.quantity ?? inv.stock ?? 0;
      const min = inv.minQuantity ?? inv.minStock ?? 0;
      return min > 0 && qty < min;
    })
    .map((inv: any): StockAlert => {
      const qty = inv.quantity ?? inv.stock ?? 0;
      const min = inv.minQuantity ?? inv.minStock ?? 0;
      const name = inv.productName || inv.product?.name || "Sản phẩm";
      const warehouse = inv.warehouseName || inv.warehouse?.name || "";
      const ratio = qty / min;

      const level: AlertLevel = ratio <= 0.3 ? "critical" : "warning";

      return {
        id: `inv-${inv.productId || inv.id}-${inv.warehouseId}`,
        level,
        title: `${name} — ${level === "critical" ? "Tồn kho cực thấp" : "Sắp hết hàng"}`,
        description: `Tồn kho hiện tại: ${qty.toLocaleString()} — dưới mức tối thiểu ${min.toLocaleString()}${warehouse ? ` (${warehouse})` : ""}. Cần lập phiếu nhập.`,
        time: "Vừa cập nhật",
        read: false,
      };
    });
}

function buildAlertsFromLogs(logs: any[]): StockAlert[] {
  return logs.map(
    (log: any): StockAlert => ({
      id: `log-${log.id}`,
      level: "info",
      title: log.action || log.description || "Cập nhật kho",
      description:
        log.detail ||
        log.note ||
        `Sản phẩm: ${log.productName || log.product?.name || "—"} | Kho: ${log.warehouseName || log.warehouse?.name || "—"}`,
      time: log.createdAt
        ? new Date(log.createdAt).toLocaleString("vi-VN")
        : "—",
      read: true,
    }),
  );
}

export default function StockAlerts() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, logRes] = await Promise.all([
        inventoryApi.getInventories(),
        inventoryLogApi.getLogs(),
      ]);

      const inventories = invRes.data || invRes;
      const logs = logRes.data || logRes;

      const invAlerts = buildAlertsFromInventory(inventories);
      const logAlerts = buildAlertsFromLogs(logs);

      // Cảnh báo tồn kho lên đầu, sau đó là logs
      setAlerts([...invAlerts, ...logAlerts]);
    } catch (err: any) {
      setError("❌ " + (err.response?.data?.message || "Lỗi tải thông báo"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const markRead = (id: number | string) =>
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a)),
    );

  const markAllRead = () =>
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            Thông báo hàng tồn kho
            {unreadCount > 0 && (
              <span className="text-xs font-medium bg-red-500 text-white px-2 py-0.5 rounded-full">
                {unreadCount} mới
              </span>
            )}
          </h2>
          <p className="text-sm text-gray-400">
            Cảnh báo sản phẩm sắp hết và lịch sử kho
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAlerts}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors border border-indigo-200"
            >
              <CheckCheck size={13} />
              Đánh dấu đã đọc
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-sm text-gray-400">
          Đang tải...
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-10 text-sm text-gray-400">
          Không có thông báo nào
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const cfg = alertConfig[alert.level];
            return (
              <div
                key={alert.id}
                onClick={() => markRead(alert.id)}
                className={`flex items-start gap-3 px-4 py-4 rounded-xl border cursor-pointer transition-opacity ${cfg.containerClass} ${
                  alert.read ? "opacity-60" : "opacity-100"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.iconClass}`}
                >
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm text-gray-800 ${!alert.read ? "font-semibold" : "font-medium"}`}
                    >
                      {alert.title}
                    </p>
                    {!alert.read && (
                      <span className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {alert.description}
                  </p>
                  <p className="text-xs text-gray-400 mt-1.5">{alert.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && unreadCount === 0 && alerts.length > 0 && (
        <p className="text-center text-sm text-gray-400 py-2">
          Tất cả thông báo đã được đọc
        </p>
      )}
    </div>
  );
}
