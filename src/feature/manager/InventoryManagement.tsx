import { useState, useEffect } from "react";
import { Search, RefreshCw, BarChart3, AlertTriangle } from "lucide-react";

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
    label: "Đủ hàng",
    badgeClass: "bg-green-50 text-green-700",
    rowClass: "",
  },
  low: {
    label: "Sắp hết",
    badgeClass: "bg-amber-50 text-amber-700",
    rowClass: "bg-amber-50/30",
  },
  out: {
    label: "Thiếu hàng",
    badgeClass: "bg-red-50 text-red-600",
    rowClass: "bg-red-50/30",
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
      setInventories(invRes.data || invRes);
      setWarehouses(wRes.data || wRes);
    } catch (err: any) {
      setError("❌ " + (err.response?.data?.message || "Lỗi tải dữ liệu"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      alert("✅ Cập nhật tồn kho thành công!");
      setEditingRow(null);
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi cập nhật"));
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Báo cáo & Quản lý tồn kho
          </h2>
          <p className="text-sm text-gray-400">
            Theo dõi và cập nhật tồn kho toàn hệ thống
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Làm
          mới
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-violet-50 rounded-lg flex items-center justify-center">
              <BarChart3 size={17} className="text-violet-600" />
            </div>
            <p className="text-xs font-medium text-gray-400">Tổng mặt hàng</p>
          </div>
          <p className="text-3xl font-bold text-violet-600">{total}</p>
        </div>
        <div className="bg-white rounded-xl border border-amber-100 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
              <AlertTriangle size={17} className="text-amber-600" />
            </div>
            <p className="text-xs font-medium text-gray-400">Sắp hết hàng</p>
          </div>
          <p className="text-3xl font-bold text-amber-600">{lowCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-red-100 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
              <AlertTriangle size={17} className="text-red-600" />
            </div>
            <p className="text-xs font-medium text-gray-400">Thiếu hàng</p>
          </div>
          <p className="text-3xl font-bold text-red-600">{outCount}</p>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Tìm sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
          />
        </div>
        <select
          value={warehouseFilter}
          onChange={(e) => setWarehouseFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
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
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="sufficient">Đủ hàng</option>
          <option value="low">Sắp hết</option>
          <option value="out">Thiếu hàng</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Sản phẩm
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Kho
                </th>
                <th className="text-right text-xs font-semibold text-gray-400 px-4 py-3">
                  Tồn kho
                </th>
                <th className="text-right text-xs font-semibold text-gray-400 px-4 py-3">
                  Tối thiểu
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Mức tồn
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Trạng thái
                </th>
                <th className="px-4 py-3 w-20">Sửa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                filtered.map((inv: any, idx: number) => {
                  const qty = inv.quantity ?? inv.stock ?? 0;
                  const min = inv.minQuantity ?? inv.minStock ?? 0;
                  const s = getStatus(qty, min);
                  const cfg = statusCfg[s];
                  const pct = min > 0 ? Math.min((qty / min) * 100, 100) : 100;
                  return (
                    <tr
                      key={idx}
                      className={`hover:bg-gray-50 transition-colors ${cfg.rowClass}`}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {inv.productName || inv.product?.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {inv.warehouseName || inv.warehouse?.name || "—"}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-semibold ${
                          s === "out"
                            ? "text-red-600"
                            : s === "low"
                              ? "text-amber-600"
                              : "text-gray-800"
                        }`}
                      >
                        {qty.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400">
                        {min.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 w-32">
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct <= 30
                                ? "bg-red-400"
                                : pct <= 60
                                  ? "bg-amber-400"
                                  : "bg-green-400"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badgeClass}`}
                        >
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleEdit(inv)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium hover:underline"
                        >
                          Sửa
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit modal */}
      {editingRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={() => setEditingRow(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-gray-800">
                Cập nhật tồn kho
              </h3>
              <button
                onClick={() => setEditingRow(null)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ×
              </button>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-4">
              {editingRow.productName || editingRow.product?.name || "Sản phẩm"}{" "}
              —{" "}
              {editingRow.warehouseName || editingRow.warehouse?.name || "Kho"}
            </p>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500">
                  Số lượng tồn kho
                </label>
                <input
                  type="number"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  min={0}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500">
                  Tồn kho tối thiểu
                </label>
                <input
                  type="number"
                  value={editMin}
                  onChange={(e) => setEditMin(e.target.value)}
                  min={0}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setEditingRow(null)}
                className="flex-1 py-2.5 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
