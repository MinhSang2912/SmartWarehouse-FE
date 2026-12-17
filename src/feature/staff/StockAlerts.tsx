import { useState, useEffect } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import { inventoryApi, inventoryLogApi } from "../../api/InventoryApi";

interface StockAlert {
  id: string;
  type: "low-stock" | "log";
  level?: "critical" | "warning";
  title: string;
  description: string;
  time: string;
  timestamp: string;
  quantity?: number;
  actionType?: "Import" | "Export";
  createdBy?: string;
  code?: string;
}

type FilterType = "all" | "low-stock" | "log";

export default function StockAlerts() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 7;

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
            id: `low-${inv.productId || inv.id || Math.random()}`,
            type: "low-stock",
            level: isCritical ? "critical" : "warning",
            title: `${name} — ${isCritical ? "Thiếu hàng nghiêm trọng" : "Sắp hết hàng"}`,
            description: `Tồn hiện tại: ${qty.toLocaleString("vi-VN")} (mức tối thiểu: ${min.toLocaleString("vi-VN")})${warehouse ? ` tại ${warehouse}` : ""}. Cần lập phiếu nhập bổ sung.`,
            time: "Cập nhật hiện tại",
            timestamp: new Date().toISOString(),
            quantity: qty,
          };
        });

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
          title: log.code
            ? `${isImport ? "Nhập kho" : "Xuất kho"} · ${log.code}`
            : "Biến động tồn kho",
          description: log.description || log.detail || log.note || "Đã cập nhật số lượng tồn kho.",
          time: createdAt
            ? new Date(createdAt).toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—",
          timestamp: createdAt,
          quantity,
          actionType: isImport ? "Import" : "Export",
          createdBy: log.userName || log.username || "—",
          code: log.code,
        };
      });

      const allAlerts = [...lowStockAlerts, ...logAlerts].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );

      setAlerts(allAlerts);
      setCurrentPage(1);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Không thể tải cảnh báo và nhật ký kho.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const filteredAlerts =
    filter === "all" ? alerts : alerts.filter((a) => a.type === filter);

  const lowStockCount = alerts.filter((a) => a.type === "low-stock").length;
  const logCount = alerts.filter((a) => a.type === "log").length;

  const totalPages = Math.ceil(filteredAlerts.length / PAGE_SIZE);
  const paginatedAlerts = filteredAlerts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const getIcon = (alert: StockAlert) => {
    if (alert.type === "low-stock") {
      return (
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            alert.level === "critical"
              ? "bg-red-50 text-red-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          <AlertTriangle size={17} />
        </div>
      );
    }
    if (alert.actionType === "Import") {
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <ArrowDownToLine size={17} />
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
        <ArrowUpFromLine size={17} />
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Thanh bộ lọc loại thông báo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200/80 rounded-xl p-1 gap-1">
          {(
            [
              { key: "all", label: `Tất cả (${alerts.length})` },
              { key: "low-stock", label: `Cảnh báo tồn thấp (${lowStockCount})` },
              { key: "log", label: `Nhật ký nhập xuất (${logCount})` },
            ] as { key: FilterType; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === tab.key
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center text-slate-400">
          <div className="w-6 h-6 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm">Đang tải dữ liệu...</p>
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center text-slate-400">
          <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm">Không có thông báo hoặc nhật ký nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="divide-y divide-slate-100">
            {paginatedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-4 p-5 hover:bg-slate-50/60 transition-colors"
              >
                {getIcon(alert)}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {alert.title}
                    </p>
                    {alert.type === "log" && alert.quantity !== undefined && (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                          alert.actionType === "Import"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {alert.actionType === "Import" ? "+" : "-"}
                        {Math.abs(alert.quantity).toLocaleString("vi-VN")}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 mt-1">
                    {alert.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                    <span>{alert.time}</span>
                    {alert.createdBy && alert.createdBy !== "—" && (
                      <span>· Thực hiện: {alert.createdBy}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs">
              <p className="text-slate-500">
                Trang{" "}
                <span className="font-semibold text-slate-700">
                  {currentPage}
                </span>{" "}
                / {totalPages}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600"
                >
                  <ChevronLeft size={14} />
                  Trước
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600"
                >
                  Sau
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
