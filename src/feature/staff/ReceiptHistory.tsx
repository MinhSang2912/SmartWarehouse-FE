import { useState, useEffect } from "react";
import {
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Filter,
  Warehouse,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Package,
} from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";

import DeliverySuccessModal from "../../components/staff/DeliverySuccessModal";
import DeliveryFailedModal from "../../components/staff/DeliveryFailedModal";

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

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailedModal, setShowFailedModal] = useState(false);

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
        status: (item.status || "pending").toLowerCase(),
        raw: item,
      });

      const imports = (Array.isArray(impRes) ? impRes : impRes?.data || [])
        .filter((i: any) => i.id || i.code)
        .map((i: any) => toReceipt(i, "import"));

      const exports = (Array.isArray(expRes) ? expRes : expRes?.data || [])
        .filter((e: any) => e.id || e.code)
        .map((e: any) => toReceipt(e, "export"));

      const allReceipts = [...imports, ...exports].sort(
        (a, b) =>
          new Date(b.createAt).getTime() - new Date(a.createAt).getTime(),
      );

      setReceipts(allReceipts);
      setCurrentPage(1);
    } catch {
      setError("Không thể tải lịch sử phiếu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [tab, filterDate, filterStatus, filterWarehouse]);

  useEffect(() => {
    fetchData();
  }, [tab]);

  const normalize = (s: string) => (s || "").toLowerCase().trim();

  const STATUS_MAP: Record<string, { text: string; color: string }> = {
    pending: {
      text: "Chờ duyệt",
      color: "bg-slate-100 text-slate-600",
    },
    approved: {
      text: "Đã duyệt",
      color: "bg-blue-50 text-blue-700",
    },
    completed: {
      text: "Hoàn thành",
      color: "bg-emerald-50 text-emerald-700",
    },
    failed: {
      text: "Giao thất bại",
      color: "bg-orange-50 text-orange-700",
    },
    rejected: {
      text: "Từ chối",
      color: "bg-red-50 text-red-600",
    },
  };

  const getStatusInfo = (status: string) =>
    STATUS_MAP[normalize(status)] ?? {
      text: status || "Chờ duyệt",
      color: "bg-slate-100 text-slate-600",
    };

  const formatDate = (d: string) =>
    !d || d === "—"
      ? "—"
      : new Date(d).toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

  const totalPages = Math.ceil(receipts.length / PAGE_SIZE);
  const paginatedReceipts = receipts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 7)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | string)[] = [];
    const delta = 2;
    pages.push(1);
    if (currentPage - delta > 2) pages.push("...");
    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage + delta < totalPages - 1) pages.push("...");
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  };

  const uniqueWarehouses = [
    ...new Set(receipts.map((r) => r.warehouse).filter((w) => w && w !== "—")),
  ];

  const isApproved = selectedReceipt
    ? normalize(selectedReceipt.status) === "approved"
    : false;

  const openDeliverySuccess = () => {
    if (!isApproved) return;
    setShowSuccessModal(true);
  };

  const openDeliveryFailed = () => {
    if (!isApproved) return;
    setShowFailedModal(true);
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        {/* Tabs + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-3 border-b border-slate-100">
          <div className="flex gap-1">
            {(["all", "import", "export"] as TabFilter[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  tab === t
                    ? "border-indigo-600 text-indigo-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {t === "all"
                  ? "Tất cả phiếu"
                  : t === "import"
                    ? "Phiếu nhập kho"
                    : "Phiếu xuất kho"}
              </button>
            ))}
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="mb-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>

        {/* Bộ lọc */}
        <div className="p-4 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-slate-50/40">
          <div className="relative">
            <Warehouse
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={filterWarehouse}
              onChange={(e) => setFilterWarehouse(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl outline-none bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            >
              <option value="">Tất cả kho</option>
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
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-9 py-2 px-3 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full py-2 px-3 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Pending">Chờ duyệt</option>
            <option value="Approved">Đã duyệt</option>
            <option value="Completed">Hoàn thành</option>
            <option value="Failed">Giao thất bại</option>
            <option value="Rejected">Từ chối</option>
          </select>

          <button
            onClick={fetchData}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium transition-colors"
          >
            <Filter size={14} /> Áp dụng lọc
          </button>

          <button
            onClick={() => {
              setFilterDate("");
              setFilterStatus("");
              setFilterWarehouse("");
            }}
            className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors"
          >
            Xóa bộ lọc
          </button>
        </div>

        {/* Bảng dữ liệu */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-500 text-left">
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                  Mã phiếu
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                  Loại phiếu
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                  Ngày lập
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                  Kho hàng
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider w-20">
                  Xem
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-400">
                    Đang tải lịch sử phiếu...
                  </td>
                </tr>
              ) : receipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-400">
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không tìm thấy phiếu nào</p>
                  </td>
                </tr>
              ) : (
                paginatedReceipts.map((r, idx) => (
                  <tr
                    key={`${r.type}-${r.id}-${idx}`}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">
                      {r.code}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                          r.type === "import"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.type === "import" ? "Nhập kho" : "Xuất kho"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(r.createAt)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{r.warehouse}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${getStatusInfo(r.status).color}`}
                      >
                        {getStatusInfo(r.status).text}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => setSelectedReceipt(r)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Xem chi tiết phiếu"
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

        {/* Phân trang */}
        {!loading && receipts.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-500">
              Hiển thị{" "}
              <span className="font-semibold text-slate-700">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, receipts.length)}
              </span>{" "}
              trên tổng{" "}
              <span className="font-semibold text-slate-700">
                {receipts.length}
              </span>{" "}
              phiếu
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-slate-600"
              >
                <ChevronLeft size={14} /> Trước
              </button>

              {getPageNumbers().map((page, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    typeof page === "number" && setCurrentPage(page)
                  }
                  disabled={page === "..."}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg font-medium transition-colors ${
                    page === currentPage
                      ? "bg-indigo-600 text-white"
                      : page === "..."
                        ? "cursor-default text-slate-400"
                        : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-slate-600"
              >
                Sau <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal chi tiết phiếu */}
      {selectedReceipt && !showSuccessModal && !showFailedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Chi tiết phiếu{" "}
                  <span className="font-mono text-indigo-600">
                    {selectedReceipt.code}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedReceipt.type === "import"
                    ? "Phiếu nhập kho"
                    : "Phiếu xuất kho"}
                </p>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                {[
                  ["Người lập", selectedReceipt.user],
                  ["Kho hàng", selectedReceipt.warehouse],
                  ["Ngày lập", formatDate(selectedReceipt.createAt)],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="p-3 rounded-xl bg-slate-50/70 border border-slate-100"
                  >
                    <p className="text-slate-400 text-xs mb-1">{label}</p>
                    <p className="font-medium text-slate-800">{val || "—"}</p>
                  </div>
                ))}
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                  <p className="text-slate-400 text-xs mb-1">Trạng thái</p>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusInfo(selectedReceipt.status).color}`}
                  >
                    {getStatusInfo(selectedReceipt.status).text}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                {[
                  [
                    "Người nhận",
                    selectedReceipt.raw?.receiver ||
                      selectedReceipt.raw?.receiverName,
                  ],
                  [
                    "Ngày giao nhận",
                    selectedReceipt.raw?.receivedDate
                      ? formatDate(selectedReceipt.raw.receivedDate)
                      : "—",
                  ],
                  [
                    "Đơn vị giao hàng",
                    selectedReceipt.raw?.carrier ||
                      selectedReceipt.raw?.carrierName,
                  ],
                  [
                    "Người duyệt",
                    selectedReceipt.raw?.approver ||
                      selectedReceipt.raw?.approverName,
                  ],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="p-3 rounded-xl border border-slate-100"
                  >
                    <p className="text-slate-400 text-xs mb-1">{label}</p>
                    <p className="font-medium text-slate-700">{val || "—"}</p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <Package size={15} className="text-indigo-600" />
                  Danh sách mặt hàng
                </h4>
                <div className="border rounded-xl overflow-hidden border-slate-200/80 max-h-60 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500 sticky top-0">
                      <tr className="text-left">
                        <th className="px-4 py-2.5 text-xs font-semibold">
                          Sản phẩm
                        </th>
                        <th className="px-4 py-2.5 text-xs font-semibold">
                          Mã SKU
                        </th>
                        <th className="px-4 py-2.5 text-right text-xs font-semibold">
                          Số lượng
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedReceipt.raw?.details?.length > 0 ? (
                        selectedReceipt.raw.details.map(
                          (item: any, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="px-4 py-3 font-medium text-slate-800">
                                {item.productName || "—"}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-slate-400">
                                {item.productSKU || "—"}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-indigo-600">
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
                            className="text-center py-8 text-slate-400 text-xs"
                          >
                            Không có dữ liệu mặt hàng chi tiết
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
              {isApproved ? (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={openDeliverySuccess}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    <CheckCircle size={15} />
                    Xác nhận giao thành công
                  </button>
                  <button
                    onClick={openDeliveryFailed}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 transition-colors"
                  >
                    <XCircle size={15} />
                    Báo giao thất bại
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Chỉ phiếu ở trạng thái{" "}
                  <span className="font-medium text-blue-600">Đã duyệt</span>{" "}
                  mới có thể cập nhật kết quả giao nhận.
                </p>
              )}

              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl ml-auto"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && selectedReceipt && (
        <DeliverySuccessModal
          receiptId={selectedReceipt.id}
          code={selectedReceipt.code}
          type={selectedReceipt.type}
          originalData={selectedReceipt.raw}
          onSuccess={() => {
            setShowSuccessModal(false);
            setSelectedReceipt(null);
            fetchData();
          }}
          onClose={() => setShowSuccessModal(false)}
        />
      )}

      {showFailedModal && selectedReceipt && (
        <DeliveryFailedModal
          receiptId={selectedReceipt.id}
          code={selectedReceipt.code}
          type={selectedReceipt.type}
          originalData={selectedReceipt.raw}
          onSuccess={() => {
            setShowFailedModal(false);
            setSelectedReceipt(null);
            fetchData();
          }}
          onClose={() => setShowFailedModal(false)}
        />
      )}
    </div>
  );
}
