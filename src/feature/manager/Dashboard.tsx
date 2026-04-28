import { useState, useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Users,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { inventoryApi } from "../../api/InventoryApi";
import { userApi } from "../../api/UserApi";
import { productApi } from "../../api/ProductApi";

interface StatCard {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ReactNode;
  color: string;
  iconBg: string;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalImports: 0,
    totalExports: 0,
    totalProducts: 0,
    totalStaff: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  });
  const [recentImports, setRecentImports] = useState<any[]>([]);
  const [recentExports, setRecentExports] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [outOfStockItems, setOutOfStockItems] = useState<any[]>([]); // ← Thêm state này

  const getStatus = (qty: number, min: number) => {
    if (qty <= 0 || qty < min * 0.5) return "out";
    if (qty < min) return "low";
    return "sufficient";
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [impRes, expRes, invRes, userRes, prodRes] = await Promise.all([
        importApi.getImports(),
        exportApi.getExports(),
        inventoryApi.getInventories(),
        userApi.getUsers(),
        productApi.getProducts(),
      ]);

      const imports = impRes.data || impRes || [];
      const exports = expRes.data || expRes || [];
      const inventories = invRes.data || invRes || [];
      const users = userRes.data || userRes || [];
      const products = prodRes.data || prodRes || [];

      // ==================== CHỈ LẤY INVENTORY ĐANG HOẠT ĐỘNG ====================
      const activeInventories = inventories.filter(
        (inv: any) => inv.isActive === true || inv.isActive === "true",
      );

      // Low stock
      const lowStock = activeInventories.filter((inv: any) => {
        const qty = inv.quantity ?? inv.stock ?? 0;
        const min = inv.minQuantity ?? inv.minStock ?? 0;
        return getStatus(qty, min) === "low";
      });

      // Out of stock
      const outOfStock = activeInventories.filter((inv: any) => {
        const qty = inv.quantity ?? inv.stock ?? 0;
        const min = inv.minQuantity ?? inv.minStock ?? 0;
        const warehouseActive = inv.warehouseIsActive;
        const productIsActive = inv.productIsActive;
        return (
          getStatus(qty, min) === "out" && warehouseActive && productIsActive
        );
      });

      setStats({
        totalImports: imports.length,
        totalExports: exports.length,
        totalProducts: products.length,
        totalStaff: users.filter((u: any) => u.role === "Staff").length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
      });

      setRecentImports(
        [...imports]
          .sort(
            (a: any, b: any) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime(),
          )
          .slice(0, 5),
      );

      setRecentExports(
        [...exports]
          .sort(
            (a: any, b: any) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime(),
          )
          .slice(0, 5),
      );

      setLowStockItems(lowStock.slice(0, 6));
      setOutOfStockItems(outOfStock.slice(0, 6));
    } catch (err) {
      console.error("Lỗi tải dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const statCards: StatCard[] = [
    {
      label: "Tổng phiếu nhập",
      value: stats.totalImports,
      sub: "Tất cả phiếu nhập",
      icon: <ArrowDownToLine size={18} />,
      color: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Tổng phiếu xuất",
      value: stats.totalExports,
      sub: "Tất cả phiếu xuất",
      icon: <ArrowUpFromLine size={18} />,
      color: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Sản phẩm",
      value: stats.totalProducts,
      sub: "Đang quản lý",
      icon: <Boxes size={18} />,
      color: "text-violet-600",
      iconBg: "bg-violet-50",
    },
    {
      label: "Nhân viên kho",
      value: stats.totalStaff,
      sub: "Đang hoạt động",
      icon: <Users size={18} />,
      color: "text-green-600",
      iconBg: "bg-green-50",
    },
  ];

  const formatDate = (d: string) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleDateString("vi-VN");
    } catch {
      return d;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          Cập nhật lúc {new Date().toLocaleTimeString("vi-VN")}
        </p>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-100 p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-medium text-gray-400">{card.label}</p>
              <div
                className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center ${card.color}`}
              >
                {card.icon}
              </div>
            </div>
            <p className={`text-3xl font-bold ${card.color}`}>
              {loading ? "—" : card.value.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Alert row */}
      {(stats.lowStockCount > 0 || stats.outOfStockCount > 0) && !loading && (
        <div className="grid grid-cols-2 gap-4">
          {stats.lowStockCount > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle size={16} className="text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800">
                  {stats.lowStockCount} sản phẩm sắp hết hàng
                </p>
                <p className="text-xs text-amber-600">
                  Dưới mức tồn kho tối thiểu
                </p>
              </div>
            </div>
          )}
          {stats.outOfStockCount > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertTriangle size={16} className="text-red-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">
                  {stats.outOfStockCount} sản phẩm thiếu hàng
                </p>
                <p className="text-xs text-red-600">Cần nhập bổ sung ngay</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tables row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent imports */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <TrendingDown size={15} className="text-blue-500" />
              <span className="text-sm font-semibold text-gray-700">
                Phiếu nhập gần đây
              </span>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Code
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Kho
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Ngày
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-xs text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : recentImports.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-xs text-gray-400"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                recentImports.map((imp: any) => (
                  <tr key={imp.code} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                      #{imp.code}
                    </td>
                    <td className="px-4 py-2.5 text-gray-700 text-xs">
                      {imp.warehouseName || imp.warehouse?.name || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">
                      {formatDate(imp.createdAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                        {imp.statusDisplay || "--"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Recent exports */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <div className="flex items-center gap-2">
              <TrendingUp size={15} className="text-amber-500" />
              <span className="text-sm font-semibold text-gray-700">
                Phiếu xuất gần đây
              </span>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Code
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Kho
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Ngày
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-xs text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : recentExports.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-xs text-gray-400"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                recentExports.map((exp: any) => (
                  <tr key={exp.code} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                      #{exp.code}
                    </td>
                    <td className="px-4 py-2.5 text-gray-700 text-xs">
                      {exp.warehouseName || exp.warehouse?.name || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">
                      {formatDate(exp.createdAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                        {exp.statusDisplay || "--"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==================== LOW STOCK + OUT OF STOCK SECTION ==================== */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
            <AlertTriangle size={15} className="text-amber-500" />
            <span className="text-sm font-semibold text-gray-700">
              Sản phẩm cần nhập thêm
            </span>
          </div>

          <div className="p-4">
            {/* Low Stock */}
            {lowStockItems.length > 0 && (
              <div className="mb-6">
                <p className="text-xs uppercase font-medium text-amber-600 mb-3">
                  Sắp hết hàng
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {lowStockItems.map((inv: any, idx: number) => {
                    const qty = inv.quantity ?? inv.stock ?? 0;
                    const min = inv.minQuantity ?? inv.minStock ?? 0;
                    const pct = min > 0 ? Math.min((qty / min) * 100, 100) : 0;
                    const name = inv.productName || inv.product?.name || "—";
                    const warehouse =
                      inv.warehouseName || inv.warehouse?.name || "—";
                    return (
                      <div
                        key={idx}
                        className="border border-gray-100 rounded-lg p-3"
                      >
                        <p className="text-xs font-medium text-gray-700 truncate">
                          {name}
                        </p>
                        <p className="text-xs text-gray-400 mb-2">
                          {warehouse}
                        </p>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                          <div
                            className={`h-full rounded-full bg-amber-400`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-amber-600 font-medium">
                            {qty.toLocaleString()}
                          </span>
                          <span className="text-gray-400">
                            min: {min.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Out of Stock */}
            {outOfStockItems.length > 0 && (
              <div>
                <p className="text-xs uppercase font-medium text-red-600 mb-3">
                  Hết hàng
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {outOfStockItems.map((inv: any, idx: number) => {
                    const qty = inv.quantity ?? inv.stock ?? 0;
                    const min = inv.minQuantity ?? inv.minStock ?? 0;
                    const name = inv.productName || inv.product?.name || "—";
                    const warehouse =
                      inv.warehouseName || inv.warehouse?.name || "—";
                    return (
                      <div
                        key={idx}
                        className="border border-gray-100 rounded-lg p-3"
                      >
                        <p className="text-xs font-medium text-gray-700 truncate">
                          {name}
                        </p>
                        <p className="text-xs text-gray-400 mb-2">
                          {warehouse}
                        </p>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                          <div
                            className="h-full rounded-full bg-red-400"
                            style={{ width: "100%" }}
                          />
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-red-600 font-medium">
                            {qty.toLocaleString()}
                          </span>
                          <span className="text-gray-400">
                            min: {min.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
