import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Eye, RefreshCw, Search } from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { supplierApi } from "../../api/SupplierApi";
import { productApi } from "../../api/ProductApi";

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

  // Cache
  const [supplierCache, setSupplierCache] = useState<Record<number, string>>(
    {},
  );
  const [productCache, setProductCache] = useState<
    Record<string, { name: string; sku: string }>
  >({});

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
      display.includes("Approved") ||
      statusStr === "approved" ||
      statusStr === "1"
    )
      return "bg-green-50 text-green-700 border border-green-200";
    if (
      display.includes("Từ chối") ||
      display.includes("Rejected") ||
      statusStr === "rejected" ||
      statusStr === "2"
    )
      return "bg-red-50 text-red-600 border border-red-200";
    if (
      display.includes("Hoàn thành") ||
      display.includes("Completed") ||
      statusStr === "completed" ||
      statusStr === "3"
    )
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    if (
      display.includes("Thất bại") ||
      display.includes("Failed") ||
      statusStr === "failed" ||
      statusStr === "4"
    )
      return "bg-orange-50 text-orange-600 border border-orange-200";

    return "bg-gray-100 text-gray-500 border border-gray-200";
  };

  const getDisplayStatus = (r: Receipt): string => {
    return r.statusDisplay?.trim() || String(r.status) || "Chờ duyệt";
  };

  // Load tên nhà cung cấp (chỉ dùng cho phiếu nhập)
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

  // Load thông tin sản phẩm (SKU + tên)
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

  // Lấy danh sách phiếu
  const fetchData = async () => {
    setLoading(true);
    try {
      const res =
        tab === "import"
          ? await importApi.getImports()
          : await exportApi.getExports();

      const data = res.data || res || [];

      const mapped: Receipt[] = data.map((r: any) => ({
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
      }));

      setReceipts(mapped);
    } catch (err) {
      console.error("Lỗi tải danh sách phiếu:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  // Load cache khi mở modal
  useEffect(() => {
    const fetchDetailData = async () => {
      if (!selectedReceipt) return;

      // Chỉ load supplier khi là phiếu nhập
      if (selectedReceipt.type === "import") {
        if (selectedReceipt.supplierId) {
          await loadSupplierName(selectedReceipt.supplierId);
        }
        if (selectedReceipt.details?.length) {
          for (const item of selectedReceipt.details) {
            if (item.supplierId) await loadSupplierName(item.supplierId);
            const productId = item.productId || item.product?.id || item.id;
            if (productId) await loadProductInfo(String(productId));
          }
        }
      } else {
        // Phiếu xuất chỉ load product
        if (selectedReceipt.details?.length) {
          for (const item of selectedReceipt.details) {
            const productId = item.productId || item.product?.id || item.id;
            if (productId) await loadProductInfo(String(productId));
          }
        }
      }
    };
    fetchDetailData();
  }, [selectedReceipt]);

  // Duyệt phiếu - gửi toàn bộ dữ liệu + cập nhật status
  const handleApprove = async (r: Receipt) => {
    if (!window.confirm(`Bạn có chắc muốn DUYỆT phiếu #${r.code}?`)) return;

    setProcessing(r.id);
    try {
      const updateData = { ...r.raw, status: 1 };

      if (tab === "import") {
        await importApi.updateImport(r.id, updateData);
      } else {
        await exportApi.updateExport(r.id, updateData);
      }

      alert(`✅ Đã duyệt phiếu #${r.code}`);
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi khi duyệt phiếu"));
    } finally {
      setProcessing(null);
    }
  };

  // Từ chối phiếu - gửi toàn bộ dữ liệu + status + note
  const handleReject = async (r: Receipt) => {
    const reason = window.prompt(`Nhập lý do từ chối phiếu #${r.code}:`);
    if (!reason || reason.trim() === "") return;

    setProcessing(r.id);
    try {
      const updateData = { ...r.raw, status: 2, note: reason.trim() };

      if (tab === "import") {
        await importApi.updateImport(r.id, updateData);
      } else {
        await exportApi.updateExport(r.id, updateData);
      }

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

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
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
      {/* Header */}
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

      {/* Tabs + Search + Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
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
              ) : filteredReceipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    Không có phiếu nào
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((r) => (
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
      </div>

      {/* ==================== MODAL CHI TIẾT PHIẾU ==================== */}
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
              {/* Thông tin chung */}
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

                {/* Chỉ hiển thị Nhà cung cấp khi là phiếu nhập */}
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

              {/* Danh sách mặt hàng */}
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
                        {/* Chỉ hiển thị cột Nhà cung cấp khi là phiếu nhập */}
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

            {/* Footer buttons */}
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
                    Giao thành công / Duyệt phiếu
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
                    Giao thất bại / Từ chối
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
