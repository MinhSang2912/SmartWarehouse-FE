import { useState, useEffect } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Inbox,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { inventoryApi } from "../../api/InventoryApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { productApi } from "../../api/ProductApi";

type StockStatus = "sufficient" | "low" | "out";

function getStatus(quantity: number, minQuantity: number): StockStatus {
  if (quantity <= 0 || quantity < minQuantity * 0.5) return "out";
  if (quantity < minQuantity) return "low";
  return "sufficient";
}

const statusConfig: Record<
  StockStatus,
  { label: string; rowClass: string; badgeClass: string }
> = {
  sufficient: {
    label: "Ổn định",
    rowClass: "",
    badgeClass: "bg-emerald-50 text-emerald-700",
  },
  low: {
    label: "Sắp hết",
    rowClass: "bg-amber-50/20",
    badgeClass: "bg-amber-50 text-amber-700",
  },
  out: {
    label: "Thiếu nghiêm trọng",
    rowClass: "bg-red-50/25",
    badgeClass: "bg-red-50 text-red-600",
  },
};

export default function InventoryTracking() {
  const [inventories, setInventories] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedWarehouse, setSelectedWarehouse] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [invRes, wRes, pRes] = await Promise.all([
        inventoryApi.getInventories(),
        warehouseApi.getWarehouses(),
        productApi.getProducts(),
      ]);

      const allInventories = invRes.data || invRes || [];
      const allWarehouses = wRes.data || wRes || [];
      const allProducts = pRes.data || pRes || [];

      const warehouseMap = new Map(
        allWarehouses.map((w: any) => [String(w.id), w.isActive]),
      );

      const productMap = new Map(
        allProducts.map((p: any) => [
          String(p.id),
          {
            isActive: p.isActive === true,
            hasSupplier: p.supplier === true || p.hasSupplier === true || false,
          },
        ]),
      );

      const activeInventories = allInventories.filter((inv: any) => {
        const invActive = inv.isActive === true;
        const warehouseId = String(inv.warehouseId || inv.warehouse?.id || "");
        const productId = String(inv.productId || inv.product?.id || "");
        const warehouseActive = warehouseMap.get(warehouseId) === true;

        const productInfo = productMap.get(productId) as
          | { isActive: boolean; hasSupplier: boolean }
          | undefined;
        const productActive = productInfo?.isActive === true;
        const hasSupplier = productInfo?.hasSupplier === true;
        const quantity = inv.quantity ?? inv.stock ?? 0;
        const supplierCondition = hasSupplier ? true : quantity >= 0;

        return (
          invActive && warehouseActive && productActive && supplierCondition
        );
      });

      const activeWarehouses = allWarehouses.filter(
        (w: any) => w.isActive === true || w.isActive === "true",
      );

      setInventories(activeInventories);
      setWarehouses(activeWarehouses);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải dữ liệu tồn kho.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (warehouses.length > 0 && selectedWarehouse === "all") {
      setSelectedWarehouse(String(warehouses[0].id));
    }
  }, [warehouses]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedWarehouse, statusFilter]);

  const filtered = inventories.filter((inv: any) => {
    const productName = (
      inv.productName ||
      inv.product?.name ||
      ""
    ).toLowerCase();

    const warehouseId = String(inv.warehouseId || inv.warehouse?.id || "");
    const quantity = inv.quantity ?? inv.stock ?? 0;
    const minQuantity = inv.minQuantity ?? inv.minStock ?? 0;
    const status = getStatus(quantity, minQuantity);

    const matchSearch = productName.includes(search.toLowerCase());
    const matchWarehouse =
      selectedWarehouse === "all" || warehouseId === selectedWarehouse;
    const matchStatus = statusFilter === "all" || status === statusFilter;

    return matchSearch && matchWarehouse && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedInventories = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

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

  const countByStatus = (s: StockStatus) =>
    inventories.filter((inv: any) => {
      const q = inv.quantity ?? inv.stock ?? 0;
      const min = inv.minQuantity ?? inv.minStock ?? 0;
      return getStatus(q, min) === s;
    }).length;

  return (
    <div className="space-y-5">
      {/* 3 Thẻ tóm tắt */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Ổn định</p>
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {countByStatus("sufficient")}
          </p>
          <p className="text-xs text-slate-400 mt-1">Mặt hàng đủ tồn</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Sắp hết</p>
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <AlertTriangle size={16} className="text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">
            {countByStatus("low")}
          </p>
          <p className="text-xs text-slate-400 mt-1">Dưới mức tối thiểu</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">
              Thiếu nghiêm trọng
            </p>
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
              <AlertTriangle size={16} className="text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {countByStatus("out")}
          </p>
          <p className="text-xs text-slate-400 mt-1">Cần nhập bổ sung ngay</p>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-52 max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <select
          value={selectedWarehouse}
          onChange={(e) => setSelectedWarehouse(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="all">Tất cả kho</option>
          {warehouses.map((w: any) => (
            <option key={w.id} value={String(w.id)}>
              {w.name || w.warehouseName}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="sufficient">Ổn định</option>
          <option value="low">Sắp hết</option>
          <option value="out">Thiếu nghiêm trọng</option>
        </select>

        <button
          onClick={fetchData}
          disabled={loading}
          className="ml-auto flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Bảng dữ liệu */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Sản phẩm
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Kho hàng
                </th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Tồn hiện tại
                </th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Mức tối thiểu
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-14 text-sm text-slate-400"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : paginatedInventories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-14 text-slate-400">
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không tìm thấy mặt hàng nào</p>
                  </td>
                </tr>
              ) : (
                paginatedInventories.map((inv: any, idx: number) => {
                  const quantity = inv.quantity ?? inv.stock ?? 0;
                  const minQuantity = inv.minQuantity ?? inv.minStock ?? 0;
                  const status = getStatus(quantity, minQuantity);
                  const cfg = statusConfig[status];
                  const productName =
                    inv.productName || inv.product?.name || "—";
                  const warehouseName =
                    inv.warehouseName || inv.warehouse?.name || "—";

                  return (
                    <tr
                      key={idx}
                      className={`hover:bg-slate-50/70 transition-colors ${cfg.rowClass}`}
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {productName}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {warehouseName}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-semibold ${
                          status === "out"
                            ? "text-red-600"
                            : status === "low"
                              ? "text-amber-600"
                              : "text-slate-800"
                        }`}
                      >
                        {quantity.toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-400">
                        {minQuantity.toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badgeClass}`}
                        >
                          {cfg.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-500">
              Hiển thị{" "}
              <span className="font-semibold text-slate-700">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              trên tổng{" "}
              <span className="font-semibold text-slate-700">
                {filtered.length}
              </span>{" "}
              mặt hàng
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
    </div>
  );
}
