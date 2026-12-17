import { useState, useEffect } from "react";
import {
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  ChevronDown,
  BarChart3,
  Warehouse as WarehouseIcon,
  RefreshCw,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

import { warehouseApi } from "../../api/WarehouseApi";
import { DashBroadApi } from "../../api/DashBoard";

interface Warehouse {
  id: number;
  name: string;
  maxStock: number;
  isActive: boolean;
}

interface DashboardStats {
  todayReceipts: number;
  todayImport: number;
  todayExport: number;
  lowStock: number;
  yesterdayReceipts: number;
}

interface ProductStock {
  productId: string;
  productName: string;
  productSku: string;
  currentStock: number;
}

interface ImportExportData {
  day: string;
  nhap?: number;
  xuat?: number;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<number>(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<number>(
    new Date().getMonth() + 1,
  );

  const [stats, setStats] = useState<DashboardStats>({
    todayReceipts: 0,
    todayImport: 0,
    todayExport: 0,
    lowStock: 0,
    yesterdayReceipts: 0,
  });

  const [productStockData, setProductStockData] = useState<ProductStock[]>([]);
  const [importExportData, setImportExportData] = useState<ImportExportData[]>(
    [],
  );
  const [warehouseMaxStock, setWarehouseMaxStock] = useState<number>(0);

  const fetchWarehouses = async () => {
    try {
      const response = await warehouseApi.getWarehouses();
      const AllData: any[] = response.data || response;
      const activeWarehouses = AllData.filter((w) => w.isActive === true);
      setWarehouses(activeWarehouses);

      if (activeWarehouses.length > 0) {
        setSelectedWarehouse(activeWarehouses[0].id);
      }
    } catch (error) {
      console.error("Lỗi khi lấy danh sách kho:", error);
      const mockWarehouses: Warehouse[] = [
        { id: 1, name: "Kho Trung Tâm", maxStock: 1000, isActive: true },
        { id: 2, name: "Kho Miền Bắc", maxStock: 1000, isActive: true },
        { id: 3, name: "Kho Miền Nam", maxStock: 1000, isActive: true },
      ];
      setWarehouses(mockWarehouses);
      setSelectedWarehouse(mockWarehouses[0].id);
    } finally {
      setDropdownOpen(false);
    }
  };

  const fetchDashboardStats = async (warehouseId: number) => {
    if (!warehouseId) return;
    try {
      const response = await DashBroadApi.getStats(warehouseId);
      const data = response.data || response;

      setStats({
        todayReceipts: data.totalTodayReceipts || 0,
        todayImport: data.todayImportReceipt || 0,
        todayExport: data.todayExportReceipt || 0,
        lowStock: data.totalLowStock || 0,
        yesterdayReceipts: data.totalYesterdayReceipt || 0,
      });
    } catch (error) {
      console.error("Lỗi khi lấy thống kê:", error);
      setStats({
        todayReceipts: 0,
        todayImport: 0,
        todayExport: 0,
        lowStock: 0,
        yesterdayReceipts: 0,
      });
    }
  };

  const fetchProductStock = async (warehouseId: number) => {
    if (!warehouseId) return;
    try {
      const response = await DashBroadApi.getProductStock(warehouseId);
      const data: ProductStock[] = response.data || response;
      const sortedData = [...data].sort(
        (a, b) => b.currentStock - a.currentStock,
      );
      setProductStockData(sortedData);
    } catch (error) {
      console.error("Lỗi khi lấy tồn kho sản phẩm:", error);
      setProductStockData([]);
    }
  };

  const fetchImportExportData = async (warehouseId: number, month: number) => {
    if (!warehouseId) return;
    try {
      const response = await DashBroadApi.getImportExport(warehouseId, month);
      const data = response.data || response;
      const formattedData = data.map((item: any) => ({
        day: item.day.toString().padStart(2, "0"),
        nhap: item.importQuantity || 0,
        xuat: item.exportQuantity || 0,
      }));
      setImportExportData(formattedData);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu nhập/xuất:", error);
      setImportExportData([]);
    }
  };

  const fetchAllData = async (warehouseId: number, month: number) => {
    setLoading(true);
    const selectedWh = warehouses.find((w) => w.id === warehouseId);
    if (selectedWh) {
      setWarehouseMaxStock(selectedWh.maxStock);
    }

    await Promise.all([
      fetchDashboardStats(warehouseId),
      fetchProductStock(warehouseId),
      fetchImportExportData(warehouseId, month),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  useEffect(() => {
    if (selectedWarehouse) {
      fetchAllData(selectedWarehouse, selectedMonth);
    }
  }, [selectedWarehouse, selectedMonth]);

  const receiptChange = stats.todayReceipts - stats.yesterdayReceipts;
  const selectedWarehouseName =
    warehouses.find((w) => w.id === selectedWarehouse)?.name || "Chọn kho";

  return (
    <div className="space-y-6">
      {/* Thanh chọn kho & Làm mới */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative inline-block">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            disabled={loading || warehouses.length === 0}
          >
            <WarehouseIcon size={15} className="text-indigo-600" />
            <span className="font-medium">{selectedWarehouseName}</span>
            <ChevronDown
              size={15}
              className={`text-slate-400 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {dropdownOpen && warehouses.length > 0 && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute z-20 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1">
                {warehouses.map((warehouse) => (
                  <button
                    key={warehouse.id}
                    onClick={() => {
                      setSelectedWarehouse(warehouse.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 transition-colors ${
                      selectedWarehouse === warehouse.id
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-slate-700"
                    }`}
                  >
                    {warehouse.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <button
          onClick={() =>
            selectedWarehouse && fetchAllData(selectedWarehouse, selectedMonth)
          }
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      {/* 4 Thẻ chỉ số */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 animate-pulse"
            >
              <div className="h-4 bg-slate-100 rounded w-24 mb-4" />
              <div className="h-8 bg-slate-100 rounded w-16 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-28" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">
                  Phiếu lập hôm nay
                </p>
                <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
                  <TrendingUp size={18} className="text-indigo-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.todayReceipts}
              </p>
              <p
                className={`text-xs mt-1.5 ${
                  receiptChange >= 0 ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {receiptChange > 0 ? "+" : ""}
                {receiptChange} so với hôm qua
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">
                  Phiếu nhập hôm nay
                </p>
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
                  <ArrowDownToLine size={18} className="text-blue-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.todayImport}
              </p>
              <p className="text-slate-400 text-xs mt-1.5">
                Phiếu nhập phát sinh trong ngày
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">
                  Phiếu xuất hôm nay
                </p>
                <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center">
                  <ArrowUpFromLine size={18} className="text-amber-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {stats.todayExport}
              </p>
              <p className="text-slate-400 text-xs mt-1.5">
                Phiếu xuất phát sinh trong ngày
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-slate-500">
                  Cảnh báo tồn thấp
                </p>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    stats.lowStock > 0
                      ? "bg-red-50 text-red-600"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  <AlertTriangle size={18} />
                </div>
              </div>
              <p
                className={`text-2xl font-bold ${
                  stats.lowStock > 0 ? "text-red-600" : "text-slate-900"
                }`}
              >
                {stats.lowStock}
              </p>
              <p
                className={`text-xs mt-1.5 ${
                  stats.lowStock > 0 ? "text-red-500 font-medium" : "text-slate-400"
                }`}
              >
                {stats.lowStock > 0
                  ? "Mặt hàng cần nhập bổ sung"
                  : "Tất cả mặt hàng đủ tồn"}
              </p>
            </div>
          </div>

          {/* Biểu đồ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Biểu đồ tồn kho theo sản phẩm */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  <BarChart3 size={17} className="text-indigo-600" />
                  <h3 className="text-sm font-semibold text-slate-800">
                    Tồn kho theo sản phẩm
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  Sức chứa tối đa: {warehouseMaxStock.toLocaleString("vi-VN")}
                </span>
              </div>

              {productStockData.length === 0 ? (
                <div className="h-80 flex items-center justify-center text-sm text-slate-400">
                  Chưa có dữ liệu tồn kho tại kho này
                </div>
              ) : (
                <div className="overflow-x-auto pb-2">
                  <div
                    style={{
                      width:
                        Math.max(480, productStockData.length * 110) + "px",
                      height: "320px",
                    }}
                  >
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart
                        data={productStockData}
                        barCategoryGap={24}
                        margin={{ top: 10, right: 20, left: 5, bottom: 30 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                          dataKey="productSku"
                          stroke="#94a3b8"
                          tick={{ fontSize: 12, fill: "#475569" }}
                          interval={0}
                          dy={6}
                        />
                        <YAxis
                          stroke="#94a3b8"
                          tick={{ fontSize: 12, fill: "#64748b" }}
                          domain={[0, warehouseMaxStock || "auto"]}
                          tickCount={6}
                        />
                        <Tooltip
                          formatter={(value) => [
                            `${Number(value).toLocaleString("vi-VN")} đơn vị`,
                            "Tồn hiện tại",
                          ]}
                        />
                        <Legend verticalAlign="top" height={32} iconType="circle" />
                        <Bar
                          dataKey="currentStock"
                          fill="#4f46e5"
                          name="Tồn kho hiện tại"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Biểu đồ nhập/xuất theo tháng */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-5">
                <h3 className="text-sm font-semibold text-slate-800">
                  Biến động nhập / xuất trong tháng
                </h3>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer"
                  disabled={loading}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="h-80">
                {importExportData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    Chưa có dữ liệu nhập xuất trong tháng {selectedMonth}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={importExportData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        dataKey="day"
                        stroke="#94a3b8"
                        tick={{ fontSize: 12, fill: "#64748b" }}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        domain={[0, "auto"]}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          `${Number(value || 0).toLocaleString("vi-VN")} sản phẩm`,
                          name === "nhap" ? "Nhập kho" : "Xuất kho",
                        ]}
                        labelFormatter={(label) => `Ngày ${label}`}
                      />
                      <Legend verticalAlign="top" height={32} iconType="circle" />
                      <Line
                        type="monotone"
                        dataKey="nhap"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#10b981" }}
                        activeDot={{ r: 5 }}
                        name="Nhập kho"
                      />
                      <Line
                        type="monotone"
                        dataKey="xuat"
                        stroke="#f59e0b"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "#f59e0b" }}
                        activeDot={{ r: 5 }}
                        name="Xuất kho"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
