import { useState, useEffect } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  Users,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import { importApi } from "../../api/ImportApi";
import { exportApi } from "../../api/ExportApi";
import { inventoryApi } from "../../api/InventoryApi";
import { userApi } from "../../api/UserApi";
import { productApi } from "../../api/ProductApi";

const formatReceiptStatus = (raw: any) => {
  const text = (raw?.statusDisplay || raw?.statusdisplay || raw?.status || "")
    .toString()
    .trim();
  const lower = text.toLowerCase();

  if (
    lower === "pending" ||
    text.includes("Đang đợi") ||
    text.includes("Chờ duyệt") ||
    lower === "0"
  ) {
    return { label: "Chờ duyệt", cls: "bg-slate-100 text-slate-600" };
  }
  if (
    lower === "approved" ||
    text.includes("Đã duyệt") ||
    text.includes("Chấp nhận") ||
    lower === "1"
  ) {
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

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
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
  const [alertItems, setAlertItems] = useState<any[]>([]);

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

      const activeInventories = inventories.filter(
        (inv: any) => inv.isActive === true || inv.isActive === "true",
      );

      const lowStock = activeInventories.filter((inv: any) => {
        const qty = inv.quantity ?? inv.stock ?? 0;
        const min = inv.minQuantity ?? inv.minStock ?? 0;
        return getStatus(qty, min) === "low";
      });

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
        totalStaff: users.filter(
          (u: any) => u.role === "Staff" || u.roleId === 3,
        ).length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
      });

      const sortDesc = (arr: any[]) =>
        [...arr]
          .sort(
            (a: any, b: any) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime(),
          )
          .slice(0, 5);

      setRecentImports(sortDesc(imports));
      setRecentExports(sortDesc(exports));

      const combinedAlerts = [
        ...outOfStock.map((i: any) => ({ ...i, _level: "out" })),
        ...lowStock.map((i: any) => ({ ...i, _level: "low" })),
      ].slice(0, 6);
      setAlertItems(combinedAlerts);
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

  const statCards = [
    {
      label: "Tổng phiếu nhập",
      value: stats.totalImports,
      sub: "Tất cả phiếu nhập kho",
      icon: <ArrowDownToLine size={18} />,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Tổng phiếu xuất",
      value: stats.totalExports,
      sub: "Tất cả phiếu xuất kho",
      icon: <ArrowUpFromLine size={18} />,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Sản phẩm",
      value: stats.totalProducts,
      sub: "Mặt hàng đang quản lý",
      icon: <Package size={18} />,
      accent: "bg-violet-50 text-violet-600",
    },
    {
      label: "Nhân viên kho",
      value: stats.totalStaff,
      sub: "Nhân sự phụ trách kho",
      icon: <Users size={18} />,
      accent: "bg-emerald-50 text-emerald-600",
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
      {/* Thanh cập nhật */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">
          {lastUpdated
            ? `Cập nhật lần cuối lúc ${lastUpdated}`
            : "Đang tải số liệu..."}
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

      {/* 4 Thẻ chỉ số */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <div
                className={`w-9 h-9 rounded-xl ${card.accent} flex items-center justify-center`}
              >
                {card.icon}
              </div>
            </div>
            {loading ? (
              <div className="h-8 w-20 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <p className="text-2xl font-bold text-slate-900 tracking-tight">
                {card.value.toLocaleString("vi-VN")}
              </p>
            )}
            <p className="text-xs text-slate-400 mt-1.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Phiếu nhập & xuất gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ArrowDownToLine size={16} className="text-blue-600" />
              <span className="text-sm font-semibold text-slate-800">
                Phiếu nhập gần đây
              </span>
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
                        className="hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">
                          {imp.code || `#${imp.id}`}
                        </td>
                        <td className="px-5 py-3 text-slate-700 text-xs">
                          {imp.warehouseName || imp.warehouse?.name || "—"}
                        </td>
                        <td className="px-5 py-3 text-slate-400 text-xs">
                          {formatDate(imp.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${st.cls}`}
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

        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ArrowUpFromLine size={16} className="text-amber-600" />
              <span className="text-sm font-semibold text-slate-800">
                Phiếu xuất gần đây
              </span>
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
                        className="hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">
                          {exp.code || `#${exp.id}`}
                        </td>
                        <td className="px-5 py-3 text-slate-700 text-xs">
                          {exp.warehouseName || exp.warehouse?.name || "—"}
                        </td>
                        <td className="px-5 py-3 text-slate-400 text-xs">
                          {formatDate(exp.createdAt)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${st.cls}`}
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

      {/* Sản phẩm cần nhập bổ sung */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <span className="text-sm font-semibold text-slate-800">
              Sản phẩm cần nhập bổ sung
            </span>
          </div>
          {(stats.lowStockCount > 0 || stats.outOfStockCount > 0) && (
            <div className="flex items-center gap-2 text-xs">
              {stats.outOfStockCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">
                  {stats.outOfStockCount} thiếu nghiêm trọng
                </span>
              )}
              {stats.lowStockCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium">
                  {stats.lowStockCount} sắp hết
                </span>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Đang tải dữ liệu...
          </div>
        ) : alertItems.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            <CheckCircle2 size={24} className="mx-auto mb-2 text-emerald-500" />
            <p className="text-sm font-medium text-slate-600">
              Tồn kho đang ở mức ổn định
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Tất cả mặt hàng đều đạt ngưỡng tồn tối thiểu.
            </p>
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {alertItems.map((inv: any, idx: number) => {
              const qty = inv.quantity ?? inv.stock ?? 0;
              const min = inv.minQuantity ?? inv.minStock ?? 0;
              const pct = min > 0 ? Math.min((qty / min) * 100, 100) : 0;
              const name = inv.productName || inv.product?.name || "—";
              const warehouse = inv.warehouseName || inv.warehouse?.name || "—";
              const isOut = inv._level === "out";
              return (
                <div
                  key={idx}
                  className="border border-slate-200/80 rounded-xl p-3.5"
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
                      {qty <= 0 ? "Hết hàng" : isOut ? "Thiếu nặng" : "Sắp hết"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2.5">{warehouse}</p>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full ${
                        isOut ? "bg-red-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${qty <= 0 ? 0 : pct}%` }}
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
    </div>
  );
}
