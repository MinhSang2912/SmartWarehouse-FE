import { useState, useEffect } from "react";
import {
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Filter,
  Warehouse,
  Calendar,
  ClipboardList,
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
  // ===== STATES =====
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabFilter>("all");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterWarehouse, setFilterWarehouse] = useState("all");

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [actionLoading, setActionLoading] = useState<
    "success" | "failed" | null
  >(null);

  // ===== API CALLS =====
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // const params = {
      //   status: filterStatus !== "all" ? filterStatus : undefined,
      //   date: filterDate || undefined,
      //   warehouse: filterWarehouse !== "all" ? filterWarehouse : undefined,
      // };

      const [impRes, expRes] = await Promise.all([
        tab === "export"
          ? Promise.resolve({ data: [] })
          : importApi.getImports(),
        tab === "import"
          ? Promise.resolve({ data: [] })
          : exportApi.getExports(),
      ]);

      const validImports = (impRes.data || impRes || []).filter(
        (i: any) => i.id || i.code,
      );
      const validExports = (expRes.data || expRes || []).filter(
        (e: any) => e.id || e.code,
      );

      const imports: Receipt[] = validImports.map((i: any) => ({
        id: i.id,
        code: i.code || `PNK-${i.id}`,
        type: "import",
        createAt: i.createdAt || i.importDate || i.date || "",
        user: i.userName || i.user?.fullName || "—",
        warehouse: i.warehouseName || "—",
        description: i.description || i.note || "—",
        status: (i.status || "pending").toLowerCase(),
        raw: i,
      }));

      const exports: Receipt[] = validExports.map((e: any) => ({
        id: e.id,
        code: e.code || `PXK-${e.id}`,
        type: "export",
        createAt: e.createdAt || e.exportDate || e.date || "",
        user: e.userName || e.user?.fullName || "—",
        warehouse: e.warehouseName || "—",
        description: e.description || e.note || "—",
        status: (e.status || "pending").toLowerCase(),
        raw: e,
      }));

      const all = [...imports, ...exports].sort(
        (a, b) =>
          new Date(b.createAt).getTime() - new Date(a.createAt).getTime(),
      );
      setReceipts(all);
    } catch (err: any) {
      setError("❌ Lỗi hệ thống: Không thể lấy dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  // ===== HELPERS =====
  const normalize = (str: string) => (str || "").toLowerCase().trim();

  const getStatusInfo = (status: string) => {
    const s = normalize(status);
    if (s === "pending")
      return {
        text: "Đang đợi",
        color: "bg-gray-100 text-gray-700 border-gray-300",
      };
    if (s === "approved")
      return {
        text: "Chấp nhận",
        color: "bg-yellow-100 text-yellow-700 border-yellow-300",
      };
    if (s === "completed")
      return {
        text: "Hoàn thành",
        color: "bg-green-100 text-green-700 border-green-300",
      };
    if (s === "failed" || s === "rejected")
      return {
        text: "Thất bại",
        color: "bg-red-100 text-red-700 border-red-300",
      };
    return {
      text: status || "Không xác định",
      color: "bg-gray-100 text-gray-600",
    };
  };

  const isApproved = (status: string) => normalize(status) === "approved";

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
    } catch (err) {
      setError("Cập nhật trạng thái thất bại");
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === "—" || dateStr === "") return "--";
    return new Date(dateStr).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const uniqueWarehouses = [
    ...new Set(receipts.map((r) => r.warehouse).filter(Boolean)),
  ];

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

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {(["all", "import", "export"] as TabFilter[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-3 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? "border-indigo-500 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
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
              <option value="all">Tất cả nhà kho</option>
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
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Đang đợi</option>
            <option value="approved">Chấp nhận</option>
            <option value="completed">Hoàn thành</option>
            <option value="failed">Thất bại</option>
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
              setFilterStatus("all");
              setFilterWarehouse("all");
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
                receipts.map((r, index) => (
                  <tr
                    key={`${r.type}-${r.id}-${index}`}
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

      {/* ==================== MODAL CHI TIẾT ==================== */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b bg-gray-50 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Thông tin chi tiết phiếu{" "}
                  <span className="text-indigo-600">
                    {selectedReceipt.code}
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {/* Thông tin chung */}
            <div className="px-6 pt-6 pb-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Người lập
                </p>
                <p className="font-semibold">{selectedReceipt.user || "--"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Nhà kho
                </p>
                <p className="font-semibold">
                  {selectedReceipt.warehouse || "--"}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Ngày lập
                </p>
                <p className="font-semibold">
                  {formatDate(selectedReceipt.createAt)}
                </p>
              </div>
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

            {/* Thông tin mở rộng (MỚI) */}
            <div className="px-6 pb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm border-b border-dashed border-gray-100">
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Người nhận
                </p>
                <p className="font-medium">
                  {selectedReceipt.raw?.receiver || "--"}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Ngày nhận
                </p>
                <p className="font-medium">
                  {selectedReceipt.raw?.receivedDate
                    ? formatDate(selectedReceipt.raw.receivedDate)
                    : "--"}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Vận chuyển
                </p>
                <p className="font-medium">
                  {selectedReceipt.raw?.carrier || "--"}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold mb-1">
                  Người duyệt
                </p>
                <p className="font-medium">
                  {selectedReceipt.raw?.approver || "--"}
                </p>
              </div>
            </div>

            {/* Bảng sản phẩm */}
            <div className="p-6">
              <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                📦 Danh sách mặt hàng
              </h4>
              <div className="border rounded-xl overflow-hidden border-gray-100 max-h-[250px] overflow-y-auto">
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

            {/* Footer Modal */}
            <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => handleDeliveryAction("success")}
                  disabled={
                    !isApproved(selectedReceipt.status) ||
                    actionLoading !== null
                  }
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-sm transition-all ${isApproved(selectedReceipt.status) ? "bg-green-600 hover:bg-green-700" : "bg-gray-300 cursor-not-allowed"}`}
                >
                  {actionLoading === "success" ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle size={16} />
                  )}{" "}
                  Giao thành công
                </button>
                <button
                  onClick={() => handleDeliveryAction("failed")}
                  disabled={
                    !isApproved(selectedReceipt.status) ||
                    actionLoading !== null
                  }
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-sm transition-all ${isApproved(selectedReceipt.status) ? "bg-red-500 hover:bg-red-600" : "bg-gray-300 cursor-not-allowed"}`}
                >
                  {actionLoading === "failed" ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <XCircle size={16} />
                  )}{" "}
                  Giao thất bại
                </button>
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
