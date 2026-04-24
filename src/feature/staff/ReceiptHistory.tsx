import { useState, useEffect } from "react";
import {
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Filter,
  Warehouse,
  Calendar,
} from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";

type TabFilter = "all" | "import" | "export";

interface Receipt {
  id: number;
  code: string;
  type: "import" | "export";
  createAt: string;
  user: string;
  warehouse: string;
  description: string;
  status: string;
  raw: any;
}

export default function ReceiptHistory() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabFilter>("all");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterWarehouse, setFilterWarehouse] = useState("");

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [actionLoading, setActionLoading] = useState<
    "success" | "failed" | null
  >(null);

  const buildParams = () => {
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    if (filterDate) params.date = filterDate;
    if (filterWarehouse) params.warehouse = filterWarehouse;
    return params;
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = buildParams();

      const [impRes, expRes] = await Promise.all([
        tab === "export" ? Promise.resolve([]) : importApi.getImports(params),
        tab === "import" ? Promise.resolve([]) : exportApi.getExports(params),
      ]);

      const toReceipt = (item: any, type: "import" | "export"): Receipt => ({
        id: item.id,
        code: item.code || `${type === "import" ? "PNK" : "PXK"}-${item.id}`,
        type,
        createAt:
          item.createdAt ||
          item.importDate ||
          item.exportDate ||
          item.date ||
          "",
        user: item.userName || item.user?.fullName || "—",
        warehouse: item.warehouseName || "—",
        description: item.description || item.note || "—",
        status: (item.status || item.status || "pending").toLowerCase(),
        raw: item,
      });

      const imports = (Array.isArray(impRes) ? impRes : impRes?.data || [])
        .filter((i: any) => i.id || i.code)
        .map((i: any) => toReceipt(i, "import"));

      const exports = (Array.isArray(expRes) ? expRes : expRes?.data || [])
        .filter((e: any) => e.id || e.code)
        .map((e: any) => toReceipt(e, "export"));

      setReceipts(
        [...imports, ...exports].sort(
          (a, b) =>
            new Date(b.createAt).getTime() - new Date(a.createAt).getTime(),
        ),
      );
    } catch {
      setError("❌ Không thể lấy dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const normalize = (s: string) => (s || "").toLowerCase().trim();

  const STATUS_MAP: Record<string, { text: string; color: string }> = {
    pending: {
      text: "Đang đợi",
      color: "bg-gray-100 text-gray-700 border-gray-300",
    },
    approved: {
      text: "Chấp nhận",
      color: "bg-yellow-100 text-yellow-700 border-yellow-300",
    },
    completed: {
      text: "Hoàn thành",
      color: "bg-green-100 text-green-700 border-green-300",
    },
    failed: {
      text: "Thất bại",
      color: "bg-red-100 text-red-700 border-red-300",
    },
    rejected: {
      text: "Từ chối",
      color: "bg-red-100 text-red-700 border-red-300",
    },
  };

  const getStatusInfo = (status: string) =>
    STATUS_MAP[normalize(status)] ?? {
      text: status || "Không xác định",
      color: "bg-gray-100 text-gray-600",
    };

  const formatDate = (d: string) =>
    !d || d === "—"
      ? "--"
      : new Date(d).toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

  const uniqueWarehouses = [
    ...new Set(receipts.map((r) => r.warehouse).filter(Boolean)),
  ];

  const handleDeliveryAction = async (action: "success" | "failed") => {
    if (!selectedReceipt) return;
    setActionLoading(action);
    try {
      const newStatus = action === "success" ? "completed" : "failed";
      setReceipts((prev) =>
        prev.map((r) =>
          r.type === selectedReceipt.type && r.id === selectedReceipt.id
            ? { ...r, status: newStatus }
            : r,
        ),
      );
      setSelectedReceipt(null);
    } catch {
      setError("Cập nhật trạng thái thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Lịch sử lập phiếu
          </h2>
          <p className="text-sm text-gray-400">
            Tra cứu phiếu nhập xuất theo kho và thời gian
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Làm
          mới
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {(["all", "import", "export"] as TabFilter[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-3 text-sm font-medium border-b-2 -mb-px transition-all ${
                tab === t
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t === "all"
                ? "Tất cả"
                : t === "import"
                  ? "Phiếu nhập"
                  : "Phiếu xuất"}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="p-4 border-b border-gray-50 grid grid-cols-1 md:grid-cols-5 gap-3 bg-gray-50/30">
          <div className="relative">
            <Warehouse
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              value={filterWarehouse}
              onChange={(e) => setFilterWarehouse(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none bg-white focus:ring-2 focus:ring-indigo-300 appearance-none"
            >
              <option value="">Tất cả nhà kho</option>
              {uniqueWarehouses.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-9 py-2 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full py-2 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Pending">Đang đợi</option>
            <option value="Approved">Chấp nhận</option>
            <option value="Completed">Hoàn thành</option>
            <option value="Failed">Thất bại</option>
          </select>

          <button
            onClick={fetchData}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-all active:scale-95"
          >
            <Filter size={14} /> Lọc dữ liệu
          </button>

          <button
            onClick={() => {
              setFilterDate("");
              setFilterStatus("");
              setFilterWarehouse("");
            }}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            Xóa lọc
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 text-left">
                <th className="px-4 py-3 font-semibold">Mã phiếu</th>
                <th className="px-4 py-3 font-semibold">Loại</th>
                <th className="px-4 py-3 font-semibold">Ngày lập</th>
                <th className="px-4 py-3 font-semibold">Kho</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : receipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    Không tìm thấy phiếu nào
                  </td>
                </tr>
              ) : (
                receipts.map((r, idx) => (
                  <tr
                    key={`${r.type}-${r.id}-${idx}`}
                    className="hover:bg-indigo-50/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-medium text-gray-700">
                      {r.code}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${r.type === "import" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"}`}
                      >
                        {r.type === "import" ? "Nhập" : "Xuất"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {formatDate(r.createAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.warehouse}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusInfo(r.status).color}`}
                      >
                        {getStatusInfo(r.status).text}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedReceipt(r)}
                        className="p-2 text-gray-400 hover:text-indigo-600 transition-all"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b bg-gray-50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">
                Chi tiết phiếu{" "}
                <span className="text-indigo-600">{selectedReceipt.code}</span>
              </h3>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <div className="px-6 pt-6 pb-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {[
                ["Người lập", selectedReceipt.user],
                ["Nhà kho", selectedReceipt.warehouse],
                ["Ngày lập", formatDate(selectedReceipt.createAt)],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                    {label}
                  </p>
                  <p className="font-semibold">{val || "--"}</p>
                </div>
              ))}
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Trạng thái
                </p>
                <span
                  className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold border ${getStatusInfo(selectedReceipt.status).color}`}
                >
                  {getStatusInfo(selectedReceipt.status).text}
                </span>
              </div>
            </div>

            <div className="px-6 pb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm border-b border-dashed border-gray-100">
              {[
                ["Người nhận", selectedReceipt.raw?.receiver],
                [
                  "Ngày nhận",
                  selectedReceipt.raw?.receivedDate
                    ? formatDate(selectedReceipt.raw.receivedDate)
                    : "--",
                ],
                ["Vận chuyển", selectedReceipt.raw?.carrier],
                ["Người duyệt", selectedReceipt.raw?.approver],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                    {label}
                  </p>
                  <p className="font-medium">{val || "--"}</p>
                </div>
              ))}
            </div>

            <div className="p-6">
              <h4 className="text-sm font-bold text-gray-700 mb-4">
                📦 Danh sách mặt hàng
              </h4>
              <div className="border rounded-xl overflow-hidden border-gray-100 max-h-62.5 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 sticky top-0">
                    <tr className="text-left">
                      <th className="px-4 py-3 font-semibold">Sản phẩm</th>
                      <th className="px-4 py-3 font-semibold">SKU</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Số lượng
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedReceipt.raw?.details?.length > 0 ? (
                      selectedReceipt.raw.details.map(
                        (item: any, idx: number) => (
                          <tr key={idx} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3 text-gray-700">
                              {item.productName || "--"}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-gray-400">
                              {item.productSKU || "--"}
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-indigo-600">
                              {Number(item.quantity || 0).toLocaleString(
                                "vi-VN",
                              )}
                            </td>
                          </tr>
                        ),
                      )
                    ) : (
                      <tr>
                        <td
                          colSpan={3}
                          className="text-center py-6 text-gray-400 italic"
                        >
                          Không có dữ liệu chi tiết
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between gap-4">
              <div className="flex gap-2">
                {(["success", "failed"] as const).map((action) => (
                  <button
                    key={action}
                    onClick={() => handleDeliveryAction(action)}
                    disabled={
                      normalize(selectedReceipt.status) !== "approved" ||
                      actionLoading !== null
                    }
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-sm transition-all ${
                      normalize(selectedReceipt.status) === "approved"
                        ? action === "success"
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-red-500 hover:bg-red-600"
                        : "bg-gray-300 cursor-not-allowed"
                    }`}
                  >
                    {actionLoading === action ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : action === "success" ? (
                      <CheckCircle size={16} />
                    ) : (
                      <XCircle size={16} />
                    )}
                    {action === "success" ? "Giao thành công" : "Giao thất bại"}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-6 py-2 text-sm font-bold text-gray-500 hover:bg-gray-200 rounded-xl"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
