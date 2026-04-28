import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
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

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 5;

  // ==================== STATUS BADGE ====================
  const getStatusBadge = (
    statusDisplay?: string,
    rawStatus?: string | number,
  ) => {
    const display = (statusDisplay || "").trim();
    const statusStr = String(rawStatus || display).toLowerCase();

    if (
      display.includes("Đang đợi") ||
      statusStr === "pending" ||
      statusStr === "0"
    )
      return "bg-gray-100 text-gray-600 border border-gray-200";
    if (
      display.includes("Đã duyệt") ||
      statusStr === "approved" ||
      statusStr === "1"
    )
      return "bg-green-50 text-green-700 border border-green-200";
    if (
      display.includes("Từ chối") ||
      statusStr === "rejected" ||
      statusStr === "2"
    )
      return "bg-red-50 text-red-600 border border-red-200";
    if (
      display.includes("Hoàn thành") ||
      statusStr === "completed" ||
      statusStr === "3"
    )
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    if (
      display.includes("Thất bại") ||
      statusStr === "failed" ||
      statusStr === "4"
    )
      return "bg-orange-50 text-orange-600 border border-orange-200";

    return "bg-gray-100 text-gray-500 border border-gray-200";
  };

  const getDisplayStatus = (r: Receipt): string => {
    return r.statusDisplay?.trim() || String(r.status) || "Chờ duyệt";
  };

  const loadSupplierName = async (supplierId: number): Promise<string> => {
    if (supplierCache[supplierId]) return supplierCache[supplierId];
    try {
      const res = await supplierApi.getSupplierById(supplierId);
      const name = res?.data?.name || res?.name || "Không xác định";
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
        name: product.name || product.productName || "Không xác định",
        sku: product.sku || product.code || "—",
      };
      setProductCache((prev) => ({ ...prev, [productId]: info }));
      return info;
    } catch {
      return { name: "—", sku: "—" };
    }
  };

  // Fetch + Sắp xếp theo thời gian tạo gần nhất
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
          note: r.note || "",
          supplierId: r.supplierId,
          details: r.details || r.detail || r.importDetails || r.products || [],
          raw: r,
        }))
        // Sắp xếp mới nhất trước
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

  // Load cache cho modal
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
    if (!window.confirm(`Bạn có chắc muốn DUYỆT phiếu #${r.code}?`)) return;
    setProcessing(r.id);
    try {
      const updateData = {
        ...r.raw,
        status: 1,
        approver: user?.username || "System",
      };
      if (tab === "import") await importApi.updateImport(r.id, updateData);
      else await exportApi.updateExport(r.id, updateData);
      alert(`✅ Đã duyệt phiếu #${r.code}`);
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi khi duyệt phiếu"));
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (r: Receipt) => {
    const reason = window.prompt(`Nhập lý do từ chối phiếu #${r.code}:`);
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
      alert(`✅ Đã từ chối phiếu #${r.code}`);
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi khi từ chối phiếu"));
    } finally {
      setProcessing(null);
    }
  };

  const filteredReceipts = receipts.filter(
    (r) =>
      String(r.id).includes(search) ||
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.createdBy.toLowerCase().includes(search.toLowerCase()),
  );

  // Phân trang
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Duyệt phiếu nhập / xuất
          </h2>
          <p className="text-sm text-gray-400">
            Xem xét và phê duyệt các phiếu kho
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {(["import", "export"] as TabType[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-8 py-4 text-sm font-medium border-b-2 -mb-px transition-colors ${
                tab === t
                  ? "border-violet-600 text-violet-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {t === "import" ? "Phiếu nhập" : "Phiếu xuất"}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Tìm theo mã phiếu, người lập..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Mã phiếu
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Ngày lập
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Kho
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Người lập
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Trạng thái
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    Đang tải...
                  </td>
                </tr>
              ) : paginatedReceipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    Không có phiếu nào
                  </td>
                </tr>
              ) : (
                paginatedReceipts.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-600">
                      #{r.code}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {formatDate(r.date)}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{r.warehouse}</td>
                    <td className="px-6 py-4 text-gray-600">{r.createdBy}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-4 py-1 text-xs font-medium rounded-full ${getStatusBadge(r.statusDisplay, r.status)}`}
                      >
                        {getDisplayStatus(r)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedReceipt(r)}
                          className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                          title="Xem chi tiết"
                        >
                          <Eye size={18} />
                        </button>
                        {getDisplayStatus(r) !== "Đã duyệt" &&
                          getDisplayStatus(r) !== "Hoàn thành" &&
                          getDisplayStatus(r) !== "Từ chối" && (
                            <>
                              <button
                                onClick={() => handleApprove(r)}
                                disabled={processing === r.id}
                                className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg disabled:opacity-50"
                                title="Duyệt"
                              >
                                <CheckCircle size={18} />
                              </button>
                              <button
                                onClick={() => handleReject(r)}
                                disabled={processing === r.id}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                title="Từ chối"
                              >
                                <XCircle size={18} />
                              </button>
                            </>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {!loading && filteredReceipts.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between text-sm">
            <div className="text-gray-500">
              Hiển thị{" "}
              <span className="font-medium">
                {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
                {Math.min(currentPage * PAGE_SIZE, filteredReceipts.length)}
              </span>{" "}
              của <span className="font-medium">{filteredReceipts.length}</span>{" "}
              phiếu
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-gray-700"
              >
                <ChevronLeft size={16} /> Trước
              </button>

              {getPageNumbers().map((page, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    typeof page === "number" && setCurrentPage(page)
                  }
                  disabled={page === "..."}
                  className={`w-9 h-9 flex items-center justify-center rounded-lg font-medium transition-colors ${
                    page === currentPage
                      ? "bg-violet-600 text-white"
                      : page === "..."
                        ? "cursor-default text-gray-400"
                        : "border border-gray-200 hover:bg-gray-50 text-gray-700"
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
                className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-gray-700"
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODAL CHI TIẾT ==================== */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-8 py-5 border-b flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h3 className="text-2xl font-semibold text-gray-800">
                Chi tiết phiếu{" "}
                <span className="text-violet-600">#{selectedReceipt.code}</span>
              </h3>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-3xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="p-8 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                    NGƯỜI LẬP
                  </p>
                  <p className="font-semibold text-lg">
                    {selectedReceipt.createdBy}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                    NHÀ KHO
                  </p>
                  <p className="font-semibold text-lg">
                    {selectedReceipt.warehouse}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                    NGÀY LẬP
                  </p>
                  <p className="font-semibold text-lg">
                    {formatDate(selectedReceipt.date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                    TRẠNG THÁI
                  </p>
                  <span
                    className={`inline-block px-5 py-1.5 text-sm font-medium rounded-full ${getStatusBadge(selectedReceipt.statusDisplay, selectedReceipt.status)}`}
                  >
                    {getDisplayStatus(selectedReceipt)}
                  </span>
                </div>

                {selectedReceipt.type === "import" &&
                  selectedReceipt.supplierId && (
                    <div className="lg:col-span-4">
                      <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                        NHÀ CUNG CẤP
                      </p>
                      <p className="font-semibold text-lg">
                        {supplierCache[selectedReceipt.supplierId] ||
                          "Đang tải..."}
                      </p>
                    </div>
                  )}
              </div>

              <div>
                <h4 className="font-semibold text-xl mb-4">
                  Danh sách mặt hàng
                </h4>
                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-8 py-4 text-sm font-medium text-gray-600">
                          Sản phẩm
                        </th>
                        <th className="text-left px-8 py-4 text-sm font-medium text-gray-600">
                          SKU
                        </th>
                        <th className="text-right px-8 py-4 text-sm font-medium text-gray-600">
                          Số lượng
                        </th>
                        {selectedReceipt.type === "import" && (
                          <th className="text-left px-8 py-4 text-sm font-medium text-gray-600">
                            Nhà cung cấp
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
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
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="px-8 py-5 font-medium text-gray-800">
                                  {displayName}
                                </td>
                                <td className="px-8 py-5 font-mono text-gray-500">
                                  {displaySku}
                                </td>
                                <td className="px-8 py-5 text-right font-semibold text-gray-700">
                                  {item.quantity ||
                                    item.soluong ||
                                    item.count ||
                                    0}
                                </td>
                                {selectedReceipt.type === "import" && (
                                  <td className="px-8 py-5 text-gray-700">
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
                            className="px-8 py-16 text-center text-gray-400"
                          >
                            Không có sản phẩm trong phiếu
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {getDisplayStatus(selectedReceipt) !== "Đã duyệt" &&
              getDisplayStatus(selectedReceipt) !== "Hoàn thành" &&
              getDisplayStatus(selectedReceipt) !== "Từ chối" && (
                <div className="border-t p-6 flex gap-4 bg-gray-50 rounded-b-2xl">
                  <button
                    onClick={() => {
                      handleApprove(selectedReceipt);
                      setSelectedReceipt(null);
                    }}
                    disabled={processing === selectedReceipt.id}
                    className="flex-1 flex items-center justify-center gap-3 py-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-2xl transition-all disabled:opacity-70"
                  >
                    <CheckCircle size={22} />
                    Duyệt phiếu
                  </button>
                  <button
                    onClick={() => {
                      handleReject(selectedReceipt);
                      setSelectedReceipt(null);
                    }}
                    disabled={processing === selectedReceipt.id}
                    className="flex-1 flex items-center justify-center gap-3 py-4 bg-red-500 hover:bg-red-600 text-white font-medium rounded-2xl transition-all disabled:opacity-70"
                  >
                    <XCircle size={22} />
                    Từ chối
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
