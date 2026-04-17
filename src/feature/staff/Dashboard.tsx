import { useState, useEffect } from "react";
import {
  TrendingUp,
  ArrowDown,
  ArrowUp,
  AlertTriangle,
  ChevronDown,
  BarChart3,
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

// ==================== TYPES ====================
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

// ==================== COMPONENT ====================
export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<number>(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<number>(
    new Date().getMonth() + 1,
  ); // Tháng hiện tại (1-12)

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

  // ==================== FETCH WAREHOUSES ====================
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

  // ==================== FETCH DASHBOARD STATS ====================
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

  // ==================== FETCH PRODUCT STOCK ====================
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
      const mockData: ProductStock[] = [
        {
          productId: "p1",
          productName: "Sản phẩm 1",
          productSku: "SP1",
          currentStock: 450,
        },
        {
          productId: "p2",
          productName: "Sản phẩm 2",
          productSku: "SP2",
          currentStock: 320,
        },
        {
          productId: "p3",
          productName: "Sản phẩm 3",
          productSku: "SP3",
          currentStock: 180,
        },
        {
          productId: "p4",
          productName: "Sản phẩm 4",
          productSku: "SP4",
          currentStock: 90,
        },
        {
          productId: "p5",
          productName: "Sản phẩm 5",
          productSku: "SP5",
          currentStock: 650,
        },
      ];
      setProductStockData(mockData);
    }
  };

  // ==================== FETCH IMPORT/EXPORT DATA (THEO THÁNG) ====================
  const fetchImportExportData = async (warehouseId: number, month: number) => {
    if (!warehouseId) return;

    try {
      const response = await DashBroadApi.getImportExport(warehouseId, month);
      const data = response.data || response;

      const formattedData = data.map((item: any) => ({
        day: item.day.toString().padStart(2, "0"), // Đảm bảo day là 2 chữ số
        nhap: item.importQuantity || 0,
        xuat: item.exportQuantity || 0,
      }));

      setImportExportData(formattedData);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu nhập/xuất:", error);
      // Mock data khi lỗi
      const mockData: ImportExportData[] = [
        { day: "01", nhap: 8, xuat: 5 },
        { day: "06", nhap: 12, xuat: 7 },
        { day: "11", nhap: 15, xuat: 9 },
        { day: "16", nhap: 10, xuat: 8 },
        { day: "21", nhap: 18, xuat: 11 },
        { day: "26", nhap: 14, xuat: 6 },
      ];
      setImportExportData(mockData);
    }
  };

  // ==================== FETCH ALL DATA ====================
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

  // ==================== EFFECTS ====================
  useEffect(() => {
    fetchWarehouses();
  }, []);

  useEffect(() => {
    if (selectedWarehouse) {
      fetchAllData(selectedWarehouse, selectedMonth);
    }
  }, [selectedWarehouse, selectedMonth]);

  // ==================== CALCULATIONS ====================
  const receiptChange = stats.todayReceipts - stats.yesterdayReceipts;

  const selectedWarehouseName =
    warehouses.find((w) => w.id === selectedWarehouse)?.name || "Chọn kho";

  const currentMonthName = new Intl.DateTimeFormat("vi-VN", {
    month: "long",
  }).format(new Date(2026, selectedMonth - 1));

  // ==================== RENDER ====================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Tổng quan</h2>
          <p className="text-sm text-gray-400">
            Chào mừng trở lại! Đây là tình hình kho hôm nay
          </p>
        </div>
      </div>

      {/* Controls: Kho + Chọn Tháng */}
      <div className="flex flex-wrap gap-4">
        {/* Warehouse Dropdown */}
        <div className="relative inline-block">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            disabled={loading || warehouses.length === 0}
          >
            <span className="font-medium">{selectedWarehouseName}</span>
            <ChevronDown
              size={18}
              className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {dropdownOpen && warehouses.length > 0 && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute z-20 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                {warehouses.map((warehouse) => (
                  <button
                    key={warehouse.id}
                    onClick={() => {
                      setSelectedWarehouse(warehouse.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                      selectedWarehouse === warehouse.id
                        ? "bg-emerald-50 text-emerald-700 font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    {warehouse.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-24 mb-4" />
              <div className="h-8 bg-gray-200 rounded w-16 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-32" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* 4 Thẻ thống kê */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Phiếu hôm nay</p>
                  <p className="text-4xl font-semibold text-gray-800 mt-1">
                    {stats.todayReceipts}
                  </p>
                </div>
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <TrendingUp size={24} className="text-emerald-600" />
                </div>
              </div>
              <p
                className={`text-sm mt-4 flex items-center gap-1 ${receiptChange >= 0 ? "text-emerald-600" : "text-red-600"}`}
              >
                <span className="font-medium">
                  {receiptChange > 0 ? "+" : ""}
                  {receiptChange}
                </span>{" "}
                so với hôm qua
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Nhập kho</p>
                  <p className="text-4xl font-semibold text-gray-800 mt-1">
                    {stats.todayImport}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <ArrowDown size={24} className="text-blue-600" />
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-4">phiếu trong ngày</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Xuất kho</p>
                  <p className="text-4xl font-semibold text-gray-800 mt-1">
                    {stats.todayExport}
                  </p>
                </div>
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                  <ArrowUp size={24} className="text-orange-600" />
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-4">phiếu trong ngày</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Sắp hết hàng</p>
                  <p className="text-4xl font-semibold text-red-600 mt-1">
                    {stats.lowStock}
                  </p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle size={24} className="text-red-600" />
                </div>
              </div>
              <p className="text-red-600 text-sm mt-4 flex items-center gap-1">
                cần nhập thêm
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Biểu đồ cột - Tồn kho theo sản phẩm (giữ nguyên logic trục Y = maxStock) */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={20} className="text-gray-600" />
                <h3 className="font-semibold text-gray-800">
                  Tồn kho theo sản phẩm
                </h3>
                <span className="text-xs text-gray-400 ml-auto">
                  {selectedWarehouseName} (Max:{" "}
                  {warehouseMaxStock.toLocaleString()})
                </span>
              </div>

              <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
                <div
                  style={{
                    width: Math.max(540, productStockData.length * 140) + "px",
                    height: "350px",
                  }}
                >
                  <ResponsiveContainer width="100%" height={380}>
                    <BarChart
                      data={productStockData}
                      barCategoryGap={24}
                      margin={{ top: 20, right: 25, left: 15, bottom: 75 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        dataKey="productSku"
                        stroke="#374151"
                        tick={{
                          fontSize: 13,
                          fontWeight: 500,
                          fill: "#374151",
                        }}
                        angle={0}
                        textAnchor="middle"
                        height={70}
                        interval={0}
                        dy={5}
                      />
                      <YAxis
                        stroke="#64748b"
                        tick={{ fontSize: 12 }}
                        domain={[0, warehouseMaxStock]}
                        tickCount={6}
                      />
                      <Tooltip
                        formatter={(value) => [
                          `${value} đơn vị`,
                          "Tồn kho hiện tại",
                        ]}
                      />
                      <Legend verticalAlign="top" height={36} iconType="rect" />
                      <Bar
                        dataKey="currentStock"
                        fill="#10b981"
                        name="Tồn kho hiện tại"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={155}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3 text-center">
                Cột xanh: Tồn kho hiện tại của từng sản phẩm
              </p>
            </div>

            {/* Biểu đồ đường - Nhập/Xuất theo tháng */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">
                  Số lượng Nhập/Xuất
                </h3>
                {/* Month Selector */}
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5">
                  <span className="text-gray-600"></span>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="bg-transparent font-medium focus:outline-none cursor-pointer"
                    disabled={loading}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option className="rounded-2xl" key={m} value={m}>
                        {new Intl.DateTimeFormat("vi-VN", {
                          month: "long",
                        }).format(new Date(2026, m - 1))}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-xs text-gray-400">
                  {selectedWarehouseName}
                </span>
              </div>
              <div className="h-80">
                {importExportData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-400">
                    Chưa có dữ liệu nhập xuất
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={importExportData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        dataKey="day"
                        stroke="#64748b"
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        stroke="#64748b"
                        tick={{ fontSize: 12 }}
                        domain={[0, "auto"]}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          `${value || 0} sản phẩm`,
                          name === "nhap" ? "Nhập kho" : "Xuất kho",
                        ]}
                        labelFormatter={(label) => `Ngày ${label}`}
                      />
                      <Legend verticalAlign="top" height={36} iconType="line" />
                      <Line
                        type="monotone"
                        dataKey="nhap"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#10b981" }}
                        activeDot={{ r: 6 }}
                        name="Nhập kho"
                      />
                      <Line
                        type="monotone"
                        dataKey="xuat"
                        stroke="#ef4444"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#ef4444" }}
                        activeDot={{ r: 6 }}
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
