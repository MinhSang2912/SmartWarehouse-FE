import { useState, useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  Users,
  Warehouse,
  FolderTree,
  Truck,
  RefreshCw,
  AlertTriangle,
  Activity,
  CheckCircle2,
} from "lucide-react";

import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { inventoryApi } from "../../api/InventoryApi";
import { userApi } from "../../api/UserApi";
import { productApi } from "../../api/ProductApi";
import { categoryApi } from "../../api/CategoryApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { supplierApi } from "../../api/SupplierApi";

const formatReceiptStatus = (raw: any) => {
  const text = (raw?.statusDisplay || raw?.statusdisplay || raw?.status || "").toString().trim();
  const lower = text.toLowerCase();

  if (lower === "pending" || text.includes("Đang đợi") || text.includes("Chờ duyệt") || lower === "0") {
    return { label: "Chờ duyệt", cls: "bg-slate-100 text-slate-600" };
  }
  if (lower === "approved" || text.includes("Đã duyệt") || text.includes("Chấp nhận") || lower === "1") {
    return { label: "Đã duyệt", cls: "bg-blue-50 text-blue-700" };
  }
  if (lower === "completed" || text.includes("Hoàn thành") || lower === "3") {
    return { label: "Hoàn thành", cls: "bg-emerald-50 text-emerald-700" };
  }
  if (lower === "rejected" || text.includes("Từ chối") || lower === "2") {
    return { label: "Từ chối", cls: "bg-red-50 text-red-600" };
  }
  if (lower === "failed" || text.includes("Thất bại") || lower === "4") {
    return { label: "Giao thất bại", cls: "bg-orange-50 text-orange-700" };
  }
  return { label: text || "Chờ duyệt", cls: "bg-slate-100 text-slate-600" };
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [stats, setStats] = useState({
    totalImports: 0,
    totalExports: 0,
    totalProducts: 0,
    totalUsers: 0,
    totalWarehouses: 0,
    totalSuppliers: 0,
    totalCategories: 0,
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

      const imports = impRes.data || impRes || [];
      const exports = expRes.data || expRes || [];
      const inventories = invRes.data || invRes || [];
      const users = userRes.data || userRes || [];
      const products = prodRes.data || prodRes || [];
      const warehouses = whRes.data || whRes || [];
      const categories = catRes.data || catRes || [];
      const suppliers = supRes.data || supRes || [];

      const lowStock = inventories.filter((inv: any) => {
        const qty = inv.quantity ?? inv.stock ?? 0;
        const min = inv.minQuantity ?? inv.minStock ?? 0;
        const isActive = inv.productIsActive;
        return min > 0 && qty < min && qty > 0 && isActive;
      });
      const outOfStock = inventories.filter((inv: any) => {
        const qty = inv.quantity;
        const isActive = inv.productIsActive;
        return qty === 0 && isActive;
      });
      const pending = (arr: any[]) =>
        arr.filter((r: any) => {
          const s = String(r.status || "").toLowerCase();
          return !r.status || s === "pending" || s === "0" || r.status === "Chờ duyệt";
        }).length;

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

      setRecentImports(sortByDate(imports).slice(0, 5));
      setRecentExports(sortByDate(exports).slice(0, 5));
      setLowStockItems([...outOfStock, ...lowStock].slice(0, 6));

      const userMap: Record<number, { name: string; count: number }> = {};
      [...imports, ...exports].forEach((r: any) => {
        const uid = r.userId || r.user?.id;
        const uname = r.userName || r.user?.username || `Tài khoản #${uid}`;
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
      setLastUpdated(new Date().toLocaleTimeString("vi-VN"));
    } catch (err) {
      console.error("Lỗi tải dữ liệu tổng quan:", err);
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

  const alertTotal = stats.lowStockCount + stats.outOfStockCount;

  const primaryCards = [
    {
      label: "Tổng phiếu nhập",
      value: stats.totalImports,
      sub:
        stats.pendingImports > 0
          ? `${stats.pendingImports} phiếu chờ duyệt`
          : "Không có phiếu chờ duyệt",
      subHighlight: stats.pendingImports > 0,
      icon: <ArrowDownToLine size={18} />,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Tổng phiếu xuất",
      value: stats.totalExports,
      sub:
        stats.pendingExports > 0
          ? `${stats.pendingExports} phiếu chờ duyệt`
          : "Không có phiếu chờ duyệt",
      subHighlight: stats.pendingExports > 0,
      icon: <ArrowUpFromLine size={18} />,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Tổng sản phẩm",
      value: stats.totalProducts,
      sub: `${stats.totalCategories} danh mục đang quản lý`,
      subHighlight: false,
      icon: <Package size={18} />,
      accent: "bg-slate-100 text-slate-700",
    },
    {
      label: "Cảnh báo tồn kho",
      value: alertTotal,
      sub:
        alertTotal > 0
          ? `${stats.outOfStockCount} hết hàng · ${stats.lowStockCount} sắp hết`
          : "Tất cả sản phẩm đều đủ hàng",
      subHighlight: alertTotal > 0,
      isDanger: alertTotal > 0,
      icon: <AlertTriangle size={18} />,
      accent:
        alertTotal > 0
          ? "bg-red-50 text-red-600"
          : "bg-emerald-50 text-emerald-600",
    },
  ];

  const systemMeta = [
    {
      label: "Kho hàng",
      value: stats.totalWarehouses,
      icon: <Warehouse size={15} className="text-slate-400" />,
    },
    {
      label: "Nhà cung cấp",
      value: stats.totalSuppliers,
      icon: <Truck size={15} className="text-slate-400" />,
    },
    {
      label: "Danh mục",
      value: stats.totalCategories,
      icon: <FolderTree size={15} className="text-slate-400" />,
    },
    {
      label: "Tài khoản",
      value: stats.totalUsers,
      icon: <Users size={15} className="text-slate-400" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Thanh trạng thái cập nhật */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-slate-400">
          {lastUpdated ? `Cập nhật lần cuối lúc ${lastUpdated}` : "Đang tải số liệu..."}
        </p>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* 4 Thẻ chỉ số chính */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <div
                className={`w-9 h-9 rounded-xl ${card.accent} flex items-center justify-center shrink-0`}
              >
                {card.icon}
              </div>
            </div>
            {loading ? (
              <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <p
                className={`text-2xl font-bold tracking-tight ${
                  card.isDanger ? "text-red-600" : "text-slate-900"
                }`}
              >
                {card.value.toLocaleString("vi-VN")}
              </p>
            )}
            <p
              className={`text-xs mt-1.5 ${
                card.isDanger
                  ? "text-red-500 font-medium"
                  : card.subHighlight
                    ? "text-amber-600 font-medium"
                    : "text-slate-400"
              }`}
            >
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Dải thông tin quy mô hệ thống (gọn, không rối) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        {systemMeta.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between sm:px-4 first:sm:pl-0 last:sm:pr-0 pt-2 sm:pt-0 first:pt-0"
          >
            <div className="flex items-center gap-2">
              {item.icon}
              <span className="text-xs text-slate-500">{item.label}</span>
            </div>
            <span className="text-sm font-semibold text-slate-800">
              {loading ? "—" : item.value.toLocaleString("vi-VN")}
            </span>
          </div>
        ))}
      </div>

      {/* Phiếu nhập & Phiếu xuất gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Phiếu nhập gần đây */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ArrowDownToLine size={16} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">
                Phiếu nhập gần đây
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {stats.totalImports} phiếu
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Mã phiếu
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Kho nhập
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Ngày lập
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-8 text-xs text-slate-400"
                    >
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : recentImports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-8 text-xs text-slate-400"
                    >
                      Chưa có phiếu nhập nào
                    </td>
                  </tr>
                ) : (
                  recentImports.map((imp: any, idx: number) => {
                    const st = formatReceiptStatus(imp);
                    return (
                      <tr
                        key={imp.code || idx}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">
                          {imp.code || `#${imp.id}`}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-700 max-w-36 truncate">
                          {imp.warehouseName || imp.warehouse?.name || "—"}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-400">
                          {formatDate(imp.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Phiếu xuất gần đây */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ArrowUpFromLine size={16} className="text-amber-600" />
              <h3 className="text-sm font-semibold text-slate-800">
                Phiếu xuất gần đây
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {stats.totalExports} phiếu
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100">
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Mã phiếu
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Kho xuất
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Ngày lập
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-400 px-5 py-2.5">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-8 text-xs text-slate-400"
                    >
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : recentExports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-8 text-xs text-slate-400"
                    >
                      Chưa có phiếu xuất nào
                    </td>
                  </tr>
                ) : (
                  recentExports.map((exp: any, idx: number) => {
                    const st = formatReceiptStatus(exp);
                    return (
                      <tr
                        key={exp.code || idx}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">
                          {exp.code || `#${exp.id}`}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-700 max-w-36 truncate">
                          {exp.warehouseName || exp.warehouse?.name || "—"}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-400">
                          {formatDate(exp.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Hàng cần nhập bổ sung & Nhân sự lập phiếu nhiều nhất */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-800">
                Sản phẩm cần nhập bổ sung
              </h3>
            </div>
            {alertTotal > 0 && (
              <span className="text-xs font-medium text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                {alertTotal} mặt hàng
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Đang tải dữ liệu...
            </div>
          ) : lowStockItems.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              <CheckCircle2
                size={24}
                className="mx-auto mb-2 text-emerald-500"
              />
              <p className="text-sm text-slate-600 font-medium">
                Tồn kho đang ở mức ổn định
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Không có sản phẩm nào dưới mức tối thiểu.
              </p>
            </div>
          ) : (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="border border-slate-200/80 rounded-xl p-3.5 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {name}
                      </p>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                          isOut
                            ? "bg-red-50 text-red-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isOut ? "Hết hàng" : "Sắp hết"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mb-2.5">{wh}</p>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full ${
                          isOut || pct <= 30 ? "bg-red-500" : "bg-amber-500"
                        }`}
                        style={{ width: `${isOut ? 0 : pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          isOut ? "text-red-600" : "text-amber-600"
                        }`}
                      >
                        Hiện có: {qty.toLocaleString("vi-VN")}
                      </span>
                      <span className="text-slate-400">
                        Tối thiểu: {min.toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Nhân sự lập phiếu nhiều nhất */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
            <Activity size={16} className="text-blue-600" />
            <h3 className="text-sm font-semibold text-slate-800">
              Nhân sự lập phiếu nhiều nhất
            </h3>
          </div>
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Đang tải dữ liệu...
            </div>
          ) : topUsers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Chưa có dữ liệu hoạt động
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {topUsers.map((u, idx) => {
                const maxCount = topUsers[0]?.count || 1;
                const pct = (u.count / maxCount) * 100;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0">
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-slate-700 truncate">
                          {u.name}
                        </p>
                        <span className="text-xs font-semibold text-slate-500 ml-2 shrink-0">
                          {u.count} phiếu
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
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
