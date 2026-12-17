import { useState, useEffect } from "react";
import {
  Search,
  RefreshCw,
  Boxes,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  X,
  Inbox,
} from "lucide-react";

import { inventoryApi } from "../../api/InventoryApi";
import { warehouseApi } from "../../api/WarehouseApi";

type StockStatus = "sufficient" | "low" | "out";

function getStatus(qty: number, min: number): StockStatus {
  if (qty <= 0 || qty < min * 0.5) return "out";
  if (qty < min) return "low";
  return "sufficient";
}

const statusCfg: Record<
  StockStatus,
  { label: string; badgeClass: string; rowClass: string }
> = {
  sufficient: {
    label: "Ổn định",
    badgeClass: "bg-emerald-50 text-emerald-700",
    rowClass: "",
  },
  low: {
    label: "Sắp hết",
    badgeClass: "bg-amber-50 text-amber-700",
    rowClass: "bg-amber-50/20",
  },
  out: {
    label: "Thiếu nghiêm trọng",
    badgeClass: "bg-red-50 text-red-600",
    rowClass: "bg-red-50/25",
  },
};

export default function InventoryManagement() {
  const [inventories, setInventories] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  const [editingRow, setEditingRow] = useState<any>(null);
  const [editQty, setEditQty] = useState("");
  const [editMin, setEditMin] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invRes, wRes] = await Promise.all([
        inventoryApi.getInventories(),
        warehouseApi.getWarehouses(),
      ]);

      const allInventories = invRes.data || invRes || [];
      const allWarehouses = wRes.data || wRes || [];

      const activeWarehouses = allWarehouses.filter(
        (w: any) => w.isActive === true || w.isActive === "true",
      );
      const activeInventories = allInventories.filter((inv: any) => {
        const invActive = inv.isActive === true;
        const warehouseActive = inv.warehouseIsActive;
        const productIsActive = inv.productIsActive;
        const qty = inv.quantity;
        return (
          (invActive && warehouseActive && productIsActive) ||
          (qty == 0 && warehouseActive && productIsActive)
        );
      });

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
    if (warehouses.length > 0 && warehouseFilter === "all") {
      setWarehouseFilter(String(warehouses[0].id));
    }
  }, [warehouses]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, warehouseFilter, statusFilter]);

  const handleEdit = (inv: any) => {
    setEditingRow(inv);
    setEditQty(String(inv.quantity ?? inv.stock ?? 0));
    setEditMin(String(inv.minQuantity ?? inv.minStock ?? 0));
  };

  const handleSave = async () => {
    if (!editingRow) return;
    setSaving(true);
    try {
      await inventoryApi.updateInventory({
        ...editingRow,
        quantity: Number(editQty),
        minQuantity: Number(editMin),
      });
      alert("Cập nhật tồn kho thành công.");
      setEditingRow(null);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data || "Không thể cập nhật tồn kho.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = inventories.filter((inv: any) => {
    const name = (inv.productName || inv.product?.name || "").toLowerCase();
    const wid = String(inv.warehouseId || inv.warehouse?.id || "");
    const qty = inv.quantity ?? inv.stock ?? 0;
    const min = inv.minQuantity ?? inv.minStock ?? 0;
    const s = getStatus(qty, min);

    return (
      name.includes(search.toLowerCase()) &&
      (warehouseFilter === "all" || wid === warehouseFilter) &&
      (statusFilter === "all" || s === statusFilter)
    );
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

  const total = inventories.length;
  const lowCount = inventories.filter(
    (i: any) =>
      getStatus(
        i.quantity ?? i.stock ?? 0,
        i.minQuantity ?? i.minStock ?? 0,
      ) === "low",
  ).length;
  const outCount = inventories.filter(
    (i: any) =>
      getStatus(
        i.quantity ?? i.stock ?? 0,
        i.minQuantity ?? i.minStock ?? 0,
      ) === "out",
  ).length;

  return (
    <div className="space-y-5">
      {/* 3 Thẻ tóm tắt */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Tổng mặt hàng</p>
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
              <Boxes size={16} className="text-violet-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{total}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Sắp hết hàng</p>
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <AlertTriangle size={16} className="text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{lowCount}</p>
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
          <p className="text-2xl font-bold text-red-600">{outCount}</p>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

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
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
          />
        </div>

        <select
          value={warehouseFilter}
          onChange={(e) => setWarehouseFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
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
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="sufficient">Ổn định</option>
          <option value="low">Sắp hết</option>
          <option value="out">Thiếu nghiêm trọng</option>
        </select>

        <button
          onClick={fetchData}
          disabled={loading}
          className="ml-auto flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* Bảng dữ liệu */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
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
                  Tỷ lệ đáp ứng
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Trạng thái
                </th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 w-20">
                  Sửa
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-14 text-sm text-slate-400"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : paginatedInventories.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-14 text-slate-400"
                  >
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không có dữ liệu phù hợp</p>
                  </td>
                </tr>
              ) : (
                paginatedInventories.map((inv: any, idx: number) => {
                  const qty = inv.quantity ?? inv.stock ?? 0;
                  const min = inv.minQuantity ?? inv.minStock ?? 0;
                  const s = getStatus(qty, min);
                  const cfg = statusCfg[s];
                  const pct = min > 0 ? Math.min((qty / min) * 100, 100) : 100;
                  return (
                    <tr
                      key={idx}
                      className={`hover:bg-slate-50/70 transition-colors ${cfg.rowClass}`}
                    >
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {inv.productName || inv.product?.name || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {inv.warehouseName || inv.warehouse?.name || "—"}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-semibold ${
                          s === "out"
                            ? "text-red-600"
                            : s === "low"
                              ? "text-amber-600"
                              : "text-slate-800"
                        }`}
                      >
                        {qty.toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-400">
                        {min.toLocaleString("vi-VN")}
                      </td>
                      <td className="px-5 py-3.5 w-36">
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct <= 30
                                ? "bg-red-500"
                                : pct <= 60
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badgeClass}`}
                        >
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => handleEdit(inv)}
                          className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                          title="Điều chỉnh tồn kho"
                        >
                          <Pencil size={15} />
                        </button>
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

      {/* Modal điều chỉnh tồn kho */}
      {editingRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          onClick={() => setEditingRow(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Điều chỉnh tồn kho
              </h3>
              <button
                onClick={() => setEditingRow(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm font-semibold text-slate-800">
                  {editingRow.productName ||
                    editingRow.product?.name ||
                    "Sản phẩm"}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {editingRow.warehouseName || editingRow.warehouse?.name || "—"}
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600">
                  Số lượng tồn hiện tại
                </label>
                <input
                  type="number"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  min={0}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600">
                  Mức tồn kho tối thiểu
                </label>
                <input
                  type="number"
                  value={editMin}
                  onChange={(e) => setEditMin(e.target.value)}
                  min={0}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 border border-slate-200 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-5 py-2 bg-violet-600 text-white text-sm font-medium rounded-xl hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
