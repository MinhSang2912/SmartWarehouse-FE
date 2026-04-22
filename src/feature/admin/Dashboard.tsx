import { useState, useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Users,
  Warehouse,
  Tag,
  Truck,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
} from "lucide-react";

import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { inventoryApi } from "../../api/InventoryApi";
import { userApi } from "../../api/UserApi";
import { productApi } from "../../api/ProductApi";
import { categoryApi } from "../../api/CategoryApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { supplierApi } from "../../api/SupplierApi";

interface StatCard {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  iconBg: string;
  sub?: string;
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalImports: 0,
    totalExports: 0,
    totalProducts: 0,
    totalUsers: 0,
    totalWarehouses: 0,
    totalCategories: 0,
    totalSuppliers: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    pendingImports: 0,
    pendingExports: 0,
  });
  const [recentImports, setRecentImports] = useState<any[]>([]);
  const [recentExports, setRecentExports] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [impRes, expRes, invRes, userRes, prodRes, whRes, catRes, supRes] =
        await Promise.all([
          importApi.getImports(),
          exportApi.getExports(),
          inventoryApi.getInventories(),
          userApi.getUsers(),
          productApi.getProducts(),
          warehouseApi.getWarehouses(),
          categoryApi.getCategories(),
          supplierApi.getSuppliers(),
        ]);

      const imports = impRes.data || impRes;
      const exports = expRes.data || expRes;
      const inventories = invRes.data || invRes;
      const users = userRes.data || userRes;
      const products = prodRes.data || prodRes;
      const warehouses = whRes.data || whRes;
      const categories = catRes.data || catRes;
      const suppliers = supRes.data || supRes;

      const lowStock = inventories.filter((inv: any) => {
        const qty = inv.quantity ?? inv.stock ?? 0;
        const min = inv.minQuantity ?? inv.minStock ?? 0;
        return min > 0 && qty < min && qty > 0;
      });
      const outOfStock = inventories.filter(
        (inv: any) => (inv.quantity ?? inv.stock ?? 0) === 0,
      );
      const pending = (arr: any[]) =>
        arr.filter((r: any) => !r.status || r.status === "Chờ duyệt").length;

      setStats({
        totalImports: imports.length,
        totalExports: exports.length,
        totalProducts: products.length,
        totalUsers: users.length,
        totalWarehouses: warehouses.length,
        totalCategories: categories.length,
        totalSuppliers: suppliers.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        pendingImports: pending(imports),
        pendingExports: pending(exports),
      });

      const sortByDate = (arr: any[]) =>
        [...arr].sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime(),
        );

      setRecentImports(sortByDate(imports).slice(0, 6));
      setRecentExports(sortByDate(exports).slice(0, 6));
      setLowStockItems([...lowStock, ...outOfStock].slice(0, 8));

      // Top người dùng theo số phiếu lập
      const userMap: Record<number, { name: string; count: number }> = {};
      [...imports, ...exports].forEach((r: any) => {
        const uid = r.userId || r.user?.id;
        const uname = r.userName || r.user?.username || `User #${uid}`;
        if (uid) {
          if (!userMap[uid]) userMap[uid] = { name: uname, count: 0 };
          userMap[uid].count++;
        }
      });
      setTopUsers(
        Object.values(userMap)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5),
      );
    } catch (err) {
      console.error("Lỗi tải dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const formatDate = (d: string) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return d;
    }
  };

  const statCards: StatCard[] = [
    {
      label: "Phiếu nhập",
      value: stats.totalImports,
      icon: <ArrowDownToLine size={18} />,
      color: "text-blue-600",
      iconBg: "bg-blue-50",
      sub:
        stats.pendingImports > 0
          ? `${stats.pendingImports} chờ duyệt`
          : "Tất cả đã xử lý",
    },
    {
      label: "Phiếu xuất",
      value: stats.totalExports,
      icon: <ArrowUpFromLine size={18} />,
      color: "text-amber-600",
      iconBg: "bg-amber-50",
      sub:
        stats.pendingExports > 0
          ? `${stats.pendingExports} chờ duyệt`
          : "Tất cả đã xử lý",
    },
    {
      label: "Sản phẩm",
      value: stats.totalProducts,
      icon: <Boxes size={18} />,
      color: "text-violet-600",
      iconBg: "bg-violet-50",
      sub: `${stats.totalCategories} danh mục`,
    },
    {
      label: "Người dùng",
      value: stats.totalUsers,
      icon: <Users size={18} />,
      color: "text-green-600",
      iconBg: "bg-green-50",
      sub: "Đang hoạt động",
    },
    {
      label: "Kho hàng",
      value: stats.totalWarehouses,
      icon: <Warehouse size={18} />,
      color: "text-cyan-600",
      iconBg: "bg-cyan-50",
      sub: "Kho đang quản lý",
    },
    {
      label: "Nhà cung cấp",
      value: stats.totalSuppliers,
      icon: <Truck size={18} />,
      color: "text-orange-600",
      iconBg: "bg-orange-50",
      sub: "Đối tác cung cấp",
    },
    {
      label: "Danh mục",
      value: stats.totalCategories,
      icon: <Tag size={18} />,
      color: "text-pink-600",
      iconBg: "bg-pink-50",
      sub: "Nhóm sản phẩm",
    },
    {
      label: "Sắp hết hàng",
      value: stats.lowStockCount + stats.outOfStockCount,
      icon: <AlertTriangle size={18} />,
      color:
        stats.lowStockCount + stats.outOfStockCount > 0
          ? "text-red-600"
          : "text-gray-400",
      iconBg:
        stats.lowStockCount + stats.outOfStockCount > 0
          ? "bg-red-50"
          : "bg-gray-50",
      sub: `${stats.outOfStockCount} hết hàng`,
    },
  ];

  const Skeleton = () => (
    <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
  );

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">
          Cập nhật lúc {new Date().toLocaleTimeString("vi-VN")}
        </p>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* Stat cards 4x2 */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs font-medium text-gray-400">{card.label}</p>
              <div
                className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center ${card.color} shrink-0`}
              >
                {card.icon}
              </div>
            </div>
            {loading ? (
              <Skeleton />
            ) : (
              <p className={`text-3xl font-bold ${card.color}`}>
                {card.value.toLocaleString()}
              </p>
            )}
            {card.sub && (
              <p
                className={`text-xs mt-1 ${
                  card.sub.includes("chờ duyệt")
                    ? "text-amber-500 font-medium"
                    : "text-gray-400"
                }`}
              >
                {card.sub}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Alert banners */}
      {!loading && (stats.lowStockCount > 0 || stats.outOfStockCount > 0) && (
        <div className="grid grid-cols-2 gap-4">
          {stats.outOfStockCount > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertTriangle size={16} className="text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  {stats.outOfStockCount} sản phẩm hết hàng
                </p>
                <p className="text-xs text-red-500">Cần nhập bổ sung ngay</p>
              </div>
            </div>
          )}
          {stats.lowStockCount > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle size={16} className="text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">
                  {stats.lowStockCount} sản phẩm sắp hết
                </p>
                <p className="text-xs text-amber-500">
                  Dưới mức tồn kho tối thiểu
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Middle row: recent receipts */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent imports */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
            <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center">
              <TrendingDown size={13} className="text-blue-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">
              Phiếu nhập gần đây
            </span>
            <span className="ml-auto text-xs text-gray-400">
              {stats.totalImports} tổng
            </span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/60">
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  ID
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  Kho
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  NCC
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  Ngày
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  TT
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-xs text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : recentImports.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-xs text-gray-400"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                recentImports.map((imp: any) => (
                  <tr
                    key={imp.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-400">
                      #{imp.id}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-700 max-w-20 truncate">
                      {imp.warehouseName || imp.warehouse?.name || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-500 max-w-20 truncate">
                      {imp.supplierName || imp.supplier?.name || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-400">
                      {formatDate(imp.createdAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          imp.status === "Đã duyệt"
                            ? "bg-green-50 text-green-700"
                            : imp.status === "Từ chối"
                              ? "bg-red-50 text-red-600"
                              : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {imp.status || "Chờ duyệt"}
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
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
            <div className="w-6 h-6 bg-amber-50 rounded-md flex items-center justify-center">
              <TrendingUp size={13} className="text-amber-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">
              Phiếu xuất gần đây
            </span>
            <span className="ml-auto text-xs text-gray-400">
              {stats.totalExports} tổng
            </span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/60">
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  ID
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  Kho
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  Người nhận
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  Ngày
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5">
                  TT
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-xs text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : recentExports.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-xs text-gray-400"
                  >
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                recentExports.map((exp: any) => (
                  <tr
                    key={exp.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-400">
                      #{exp.id}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-700 max-w-20 truncate">
                      {exp.warehouseName || exp.warehouse?.name || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-500 max-w-20 truncate">
                      {exp.receiverName || exp.receiver || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-400">
                      {formatDate(exp.createdAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          exp.status === "Đã duyệt"
                            ? "bg-green-50 text-green-700"
                            : exp.status === "Từ chối"
                              ? "bg-red-50 text-red-600"
                              : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {exp.status || "Chờ duyệt"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom row: low stock + top users */}
      <div className="grid grid-cols-3 gap-4">
        {/* Low stock items — 2/3 width */}
        <div className="col-span-2 bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
            <div className="w-6 h-6 bg-red-50 rounded-md flex items-center justify-center">
              <AlertTriangle size={13} className="text-red-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">
              Sản phẩm cần nhập thêm
            </span>
          </div>
          {loading ? (
            <div className="p-5 text-center text-sm text-gray-400">
              Đang tải...
            </div>
          ) : lowStockItems.length === 0 ? (
            <div className="p-5 text-center text-sm text-gray-400">
              Tất cả sản phẩm đủ hàng ✓
            </div>
          ) : (
            <div className="p-4 grid grid-cols-2 gap-3">
              {lowStockItems.map((inv: any, idx: number) => {
                const qty = inv.quantity ?? inv.stock ?? 0;
                const min = inv.minQuantity ?? inv.minStock ?? 0;
                const pct = min > 0 ? Math.min((qty / min) * 100, 100) : 0;
                const name = inv.productName || inv.product?.name || "—";
                const wh = inv.warehouseName || inv.warehouse?.name || "—";
                const isOut = qty === 0;
                return (
                  <div
                    key={idx}
                    className={`border rounded-lg p-3 ${
                      isOut
                        ? "border-red-200 bg-red-50/40"
                        : "border-amber-200 bg-amber-50/30"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1.5 gap-2">
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {name}
                      </p>
                      <span
                        className={`text-xs font-medium px-1.5 py-0.5 rounded shrink-0 ${
                          isOut
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {isOut ? "Hết" : "Thấp"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-2">{wh}</p>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1.5">
                      <div
                        className={`h-full rounded-full ${isOut ? "bg-red-400" : pct <= 30 ? "bg-red-400" : "bg-amber-400"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span
                        className={`font-semibold ${isOut ? "text-red-600" : "text-amber-600"}`}
                      >
                        {qty.toLocaleString()} hiện tại
                      </span>
                      <span className="text-gray-400">
                        min {min.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top active users — 1/3 width */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
            <div className="w-6 h-6 bg-green-50 rounded-md flex items-center justify-center">
              <Activity size={13} className="text-green-500" />
            </div>
            <span className="text-sm font-semibold text-gray-700">
              Hoạt động nhiều nhất
            </span>
          </div>
          {loading ? (
            <div className="p-5 text-center text-sm text-gray-400">
              Đang tải...
            </div>
          ) : topUsers.length === 0 ? (
            <div className="p-5 text-center text-sm text-gray-400">
              Chưa có dữ liệu
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {topUsers.map((u, idx) => {
                const maxCount = topUsers[0]?.count || 1;
                const pct = (u.count / maxCount) * 100;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold shrink-0">
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-gray-700 truncate">
                          {u.name}
                        </p>
                        <span className="text-xs font-semibold text-gray-500 ml-1 shrink-0">
                          {u.count}
                        </span>
                      </div>
                      <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-400 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
