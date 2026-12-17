import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Inbox,
} from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { supplierApi } from "../../api/SupplierApi";
import { productApi } from "../../api/ProductApi";
import { useAuthStore } from "../../store/authStore";

type TabType = "import" | "export";

interface Receipt {
  id: number;
  code: string;
  type: TabType;
  date: string;
  warehouse: string;
  createdBy: string;
  status: string | number;
  statusDisplay?: string;
  note: string;
  supplierId?: number;
  details?: any[];
  raw: any;
}

export default function ApproveReceipts() {
  const [tab, setTab] = useState<TabType>("import");
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [processing, setProcessing] = useState<number | null>(null);
  const { user } = useAuthStore();
  const [supplierCache, setSupplierCache] = useState<Record<number, string>>(
    {},
  );
  const [productCache, setProductCache] = useState<
    Record<string, { name: string; sku: string }>
  >({});

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  const getStatusMeta = (
    statusDisplay?: string,
    rawStatus?: string | number,
  ) => {
    const display = (statusDisplay || "").trim();
    const statusStr = String(rawStatus ?? display).toLowerCase();

    if (
      display.includes("Đang đợi") ||
      display.includes("Chờ duyệt") ||
      statusStr === "pending" ||
      statusStr === "0"
    ) {
      return {
        label: "Chờ duyệt",
        cls: "bg-slate-100 text-slate-600",
        isPending: true,
      };
    }
    if (
      display.includes("Đã duyệt") ||
      display.includes("Chấp nhận") ||
      statusStr === "approved" ||
      statusStr === "1"
    ) {
      return {
        label: "Đã duyệt",
        cls: "bg-blue-50 text-blue-700",
        isPending: false,
      };
    }
    if (
      display.includes("Từ chối") ||
      statusStr === "rejected" ||
      statusStr === "2"
    ) {
      return {
        label: "Từ chối",
        cls: "bg-red-50 text-red-600",
        isPending: false,
      };
    }
    if (
      display.includes("Hoàn thành") ||
      statusStr === "completed" ||
      statusStr === "3"
    ) {
      return {
        label: "Hoàn thành",
        cls: "bg-emerald-50 text-emerald-700",
        isPending: false,
      };
    }
    if (
      display.includes("Thất bại") ||
      statusStr === "failed" ||
      statusStr === "4"
    ) {
      return {
        label: "Giao thất bại",
        cls: "bg-orange-50 text-orange-700",
        isPending: false,
      };
    }

    return {
      label: display || "Chờ duyệt",
      cls: "bg-slate-100 text-slate-600",
      isPending: true,
    };
  };

  const loadSupplierName = async (supplierId: number): Promise<string> => {
    if (supplierCache[supplierId]) return supplierCache[supplierId];
    try {
      const res = await supplierApi.getSupplierById(supplierId);
      const name = res?.data?.name || res?.name || "—";
      setSupplierCache((prev) => ({ ...prev, [supplierId]: name }));
      return name;
    } catch {
      return "—";
    }
  };

  const loadProductInfo = async (productId: string) => {
    if (!productId || productCache[productId]) return productCache[productId];
    try {
      const res = await productApi.getProductById(productId);
      const product = res?.data || res;
      const info = {
        name: product.name || product.productName || "—",
        sku: product.sku || product.code || "—",
      };
      setProductCache((prev) => ({ ...prev, [productId]: info }));
      return info;
    } catch {
      return { name: "—", sku: "—" };
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res =
        tab === "import"
          ? await importApi.getImports()
          : await exportApi.getExports();
      const data = res.data || res || [];

      const mapped: Receipt[] = data
        .map((r: any) => ({
          id: r.id,
          code: r.code,
          type: tab,
          date: r.createdAt || r.date || "—",
          warehouse: r.warehouseName || r.warehouse?.name || "—",
          createdBy: r.userName || r.user?.username || r.createdBy || "—",
          status: r.status,
          statusDisplay: r.statusDisplay || r.statusText || r.statusName,
          note: r.note || r.description || "",
          supplierId: r.supplierId,
          details: r.details || r.detail || r.importDetails || r.products || [],
          raw: r,
        }))
        .sort(
          (a: any, b: any) =>
            new Date(b.date).getTime() - new Date(a.date).getTime(),
        );

      setReceipts(mapped);
      setCurrentPage(1);
    } catch (err) {
      console.error("Lỗi tải danh sách phiếu:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [tab, search]);

  useEffect(() => {
    const fetchDetailData = async () => {
      if (!selectedReceipt) return;
      if (selectedReceipt.type === "import" && selectedReceipt.supplierId) {
        await loadSupplierName(selectedReceipt.supplierId);
      }
      if (selectedReceipt.details?.length) {
        for (const item of selectedReceipt.details) {
          if (item.supplierId) await loadSupplierName(item.supplierId);
          const productId = item.productId || item.product?.id || item.id;
          if (productId) await loadProductInfo(String(productId));
        }
      }
    };
    fetchDetailData();
  }, [selectedReceipt]);

  const handleApprove = async (r: Receipt) => {
    if (!window.confirm(`Xác nhận phê duyệt phiếu ${r.code}?`)) return;
    setProcessing(r.id);
    try {
      const updateData = {
        ...r.raw,
        status: 1,
        approver: user?.username || "System",
      };
      if (tab === "import") await importApi.updateImport(r.id, updateData);
      else await exportApi.updateExport(r.id, updateData);
      alert(`Đã phê duyệt phiếu ${r.code}.`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data || "Không thể phê duyệt phiếu.");
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (r: Receipt) => {
    const reason = window.prompt(`Nhập lý do từ chối phiếu ${r.code}:`);
    if (!reason || reason.trim() === "") return;
    setProcessing(r.id);
    try {
      const updateData = {
        ...r.raw,
        status: 2,
        description: reason.trim(),
        approver: user?.username || "System",
      };
      if (tab === "import") await importApi.updateImport(r.id, updateData);
      else await exportApi.updateExport(r.id, updateData);
      alert(`Đã từ chối phiếu ${r.code}.`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data || "Không thể từ chối phiếu.");
    } finally {
      setProcessing(null);
    }
  };

  const filteredReceipts = receipts.filter(
    (r) =>
      String(r.id).includes(search) ||
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.createdBy.toLowerCase().includes(search.toLowerCase()) ||
      r.warehouse.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredReceipts.length / PAGE_SIZE);
  const paginatedReceipts = filteredReceipts.slice(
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

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === "—") return "—";
    try {
      return new Date(dateStr).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        {/* Tabs + Search + Refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 pt-3 border-b border-slate-100">
          <div className="flex gap-1">
            {(["import", "export"] as TabType[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  tab === t
                    ? "border-violet-600 text-violet-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {t === "import" ? "Phiếu nhập kho" : "Phiếu xuất kho"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pb-2.5 sm:pb-2">
            <div className="relative w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Tìm mã phiếu, người lập, kho..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Làm mới
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Mã phiếu
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Ngày lập
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Kho hàng
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Người lập
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="text-center px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-400">
                    <div className="w-6 h-6 border-2 border-slate-200 border-t-violet-600 rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-sm">Đang tải danh sách phiếu...</span>
                  </td>
                </tr>
              ) : paginatedReceipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-14 text-slate-400">
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không có phiếu nào</p>
                  </td>
                </tr>
              ) : (
                paginatedReceipts.map((r) => {
                  const meta = getStatusMeta(r.statusDisplay, r.status);
                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">
                        {r.code}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(r.date)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {r.warehouse}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {r.createdBy}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full ${meta.cls}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setSelectedReceipt(r)}
                            className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          {meta.isPending && (
                            <>
                              <button
                                onClick={() => handleApprove(r)}
                                disabled={processing === r.id}
                                className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Phê duyệt"
                              >
                                <CheckCircle size={16} />
                              </button>
                              <button
                                onClick={() => handleReject(r)}
                                disabled={processing === r.id}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                title="Từ chối"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {!loading && filteredReceipts.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-500">
              Hiển thị{" "}
              <span className="font-semibold text-slate-700">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filteredReceipts.length)}
              </span>{" "}
              trên tổng{" "}
              <span className="font-semibold text-slate-700">
                {filteredReceipts.length}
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
                      ? "bg-violet-600 text-white"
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
      {selectedReceipt && (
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
                  <span className="font-mono text-violet-600">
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

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">Người lập</p>
                  <p className="font-medium text-slate-800">
                    {selectedReceipt.createdBy}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">Kho hàng</p>
                  <p className="font-medium text-slate-800">
                    {selectedReceipt.warehouse}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">Ngày lập</p>
                  <p className="font-medium text-slate-800">
                    {formatDate(selectedReceipt.date)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">Trạng thái</p>
                  <span
                    className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full ${
                      getStatusMeta(
                        selectedReceipt.statusDisplay,
                        selectedReceipt.status,
                      ).cls
                    }`}
                  >
                    {
                      getStatusMeta(
                        selectedReceipt.statusDisplay,
                        selectedReceipt.status,
                      ).label
                    }
                  </span>
                </div>

                {selectedReceipt.type === "import" &&
                  selectedReceipt.supplierId && (
                    <div className="col-span-2 sm:col-span-4 p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                      <p className="text-xs text-slate-400 mb-1">Nhà cung cấp</p>
                      <p className="font-medium text-slate-800">
                        {supplierCache[selectedReceipt.supplierId] ||
                          "Đang tải..."}
                      </p>
                    </div>
                  )}
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-3">
                  Danh sách mặt hàng
                </h4>
                <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">
                          Sản phẩm
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">
                          Mã SKU
                        </th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500">
                          Số lượng
                        </th>
                        {selectedReceipt.type === "import" && (
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">
                            Nhà cung cấp
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedReceipt.details &&
                      selectedReceipt.details.length > 0 ? (
                        selectedReceipt.details.map(
                          (item: any, index: number) => {
                            const productId =
                              item.productId || item.product?.id || item.id;
                            const productInfo = productId
                              ? productCache[String(productId)]
                              : null;
                            const displayName =
                              item.productName ||
                              item.name ||
                              productInfo?.name ||
                              "—";
                            const displaySku =
                              item.sku || productInfo?.sku || "—";
                            const itemSupplierId =
                              item.supplierId || selectedReceipt.supplierId;
                            const supplierName =
                              selectedReceipt.type === "import" &&
                              itemSupplierId
                                ? supplierCache[itemSupplierId] || "Đang tải..."
                                : "—";

                            return (
                              <tr key={index} className="hover:bg-slate-50/50">
                                <td className="px-4 py-3 font-medium text-slate-800">
                                  {displayName}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-slate-500">
                                  {displaySku}
                                </td>
                                <td className="px-4 py-3 text-right font-semibold text-slate-800">
                                  {Number(
                                    item.quantity ||
                                      item.soluong ||
                                      item.count ||
                                      0,
                                  ).toLocaleString("vi-VN")}
                                </td>
                                {selectedReceipt.type === "import" && (
                                  <td className="px-4 py-3 text-slate-600">
                                    {supplierName}
                                  </td>
                                )}
                              </tr>
                            );
                          },
                        )
                      ) : (
                        <tr>
                          <td
                            colSpan={selectedReceipt.type === "import" ? 4 : 3}
                            className="px-4 py-10 text-center text-slate-400 text-xs"
                          >
                            Không có mặt hàng nào trong phiếu
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {getStatusMeta(
              selectedReceipt.statusDisplay,
              selectedReceipt.status,
            ).isPending ? (
              <div className="border-t border-slate-100 px-6 py-4 flex justify-end gap-3 bg-slate-50/60">
                <button
                  onClick={() => {
                    handleReject(selectedReceipt);
                    setSelectedReceipt(null);
                  }}
                  disabled={processing === selectedReceipt.id}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 rounded-xl transition-colors disabled:opacity-60"
                >
                  <XCircle size={16} />
                  Từ chối
                </button>
                <button
                  onClick={() => {
                    handleApprove(selectedReceipt);
                    setSelectedReceipt(null);
                  }}
                  disabled={processing === selectedReceipt.id}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors disabled:opacity-60"
                >
                  <CheckCircle size={16} />
                  Phê duyệt phiếu
                </button>
              </div>
            ) : (
              <div className="border-t border-slate-100 px-6 py-3.5 flex justify-end bg-slate-50/60">
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl"
                >
                  Đóng
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
