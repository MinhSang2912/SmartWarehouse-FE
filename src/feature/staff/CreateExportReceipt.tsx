import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Save, AlertTriangle } from "lucide-react";
import { exportApi } from "../../api/ExportApi";
import { productApi } from "../../api/ProductApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { inventoryApi } from "../../api/InventoryApi";
import { useAuthStore } from "../../store/authStore";

interface ExportItem {
  id: number;
  productId: string; // UUID string
  stock: number;
  quantity: number;
}

export default function CreateExportReceipt() {
  const user = useAuthStore((state) => state.user);

  const [products, setProducts] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [warehouseId, setWarehouseId] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<ExportItem[]>([
    { id: Date.now(), productId: "", stock: 0, quantity: 1 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Tải danh sách kho khi mount
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const wRes = await warehouseApi.getWarehouses();
        const all: any[] = wRes.data || wRes;
        setWarehouses(all.filter((w) => w.isActive === true));
      } catch (err) {
        console.error("Lỗi tải kho:", err);
      } finally {
        setLoadingDropdowns(false);
      }
    };
    fetchWarehouses();
  }, []);

  // Khi warehouseId thay đổi → load sản phẩm thuộc kho đó
  useEffect(() => {
    if (!warehouseId) {
      setProducts([]);
      return;
    }

    const fetchProductsByWarehouse = async () => {
      setLoadingProducts(true);
      try {
        const pRes = await productApi.getByWarehouse(Number(warehouseId));
        setProducts(pRes.data || pRes || []);
      } catch (err) {
        console.error("Lỗi tải sản phẩm theo kho:", err);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProductsByWarehouse();
  }, [warehouseId]);

  // Reset items khi đổi kho
  useEffect(() => {
    if (warehouseId) {
      setItems([{ id: Date.now(), productId: "", stock: 0, quantity: 1 }]);
    }
  }, [warehouseId]);

  // Khi chọn sản phẩm → lấy tồn kho
  const handleProductChange = async (rowId: number, productId: string) => {
    updateItem(rowId, "productId", productId);
    updateItem(rowId, "stock", 0); // reset stock trước khi gọi API

    if (!productId || !warehouseId) return;

    try {
      const res = await inventoryApi.getByProductAndWarehouse(
        productId,
        Number(warehouseId),
      );
      const inv = res.data || res;
      updateItem(rowId, "stock", inv.quantity ?? inv.stock ?? 0);
    } catch (err) {
      console.error("Lỗi lấy tồn kho:", err);
      updateItem(rowId, "stock", 0);
    }
  };

  const addRow = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), productId: "", stock: 0, quantity: 1 },
    ]);
  };

  const removeRow = (id: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateItem = (
    id: number,
    field: keyof ExportItem,
    value: string | number,
  ) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };

  const generateExportCode = () => {
    const now = new Date();
    const dateStr =
      now.getFullYear().toString().slice(-2) +
      (now.getMonth() + 1).toString().padStart(2, "0") +
      now.getDate().toString().padStart(2, "0");
    const randomStr = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `EX-${dateStr}-${randomStr}`;
  };

  const hasOverflow = items.some((i) => i.stock > 0 && i.quantity > i.stock);

  const handleSubmit = async () => {
    if (!warehouseId) {
      alert("❌ Vui lòng chọn kho xuất");
      return;
    }
    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      alert("❌ Vui lòng điền đầy đủ thông tin hàng hóa");
      return;
    }
    if (hasOverflow) {
      alert("❌ Số lượng xuất vượt quá tồn kho. Vui lòng kiểm tra lại!");
      return;
    }

    setSubmitting(true);
    try {
      await exportApi.createExport({
        userId: user?.id,
        Code: generateExportCode(),
        warehouseId: Number(warehouseId),
        description: description.trim(),
        status: "Pending",
        exportDetails: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      });

      alert("✅ Lập phiếu xuất kho thành công!");

      // Reset form
      setWarehouseId("");
      setDescription("");
      setProducts([]);
      setItems([{ id: Date.now(), productId: "", stock: 0, quantity: 1 }]);
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi tạo phiếu xuất"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDropdowns) {
    return (
      <div className="flex justify-center py-12 text-gray-400">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Lập phiếu xuất kho
          </h2>
          <p className="text-sm text-gray-400">
            Người lập:{" "}
            <span className="font-medium text-gray-600">{user?.username}</span>
          </p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting || hasOverflow}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          <Save size={16} />
          {submitting ? "Đang lưu..." : "Lưu phiếu xuất"}
        </button>
      </div>

      {/* Cảnh báo tồn kho */}
      {hasOverflow && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertTriangle size={16} className="flex-shrink-0" />
          Số lượng xuất vượt quá tồn kho. Vui lòng kiểm tra lại trước khi lưu.
        </div>
      )}

      {/* Thông tin phiếu */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-700 mb-5">
          Thông tin phiếu xuất
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Người lập
            </label>
            <input
              type="text"
              value={user?.username || ""}
              readOnly
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Ngày lập
            </label>
            <input
              type="text"
              value={new Date().toLocaleDateString("vi-VN")}
              readOnly
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Kho xuất <span className="text-red-500">*</span>
            </label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">-- Chọn kho --</option>
              {warehouses.map((w: any) => (
                <option key={w.id} value={w.id}>
                  {w.name || w.warehouseName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">Mô tả</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập mô tả phiếu xuất..."
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>
      </div>

      {/* Danh sách hàng hóa */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-700 mb-5">
          Danh sách hàng hóa xuất
        </h3>

        {!warehouseId && (
          <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            ⚠️ Vui lòng chọn kho xuất để tải danh sách sản phẩm
          </div>
        )}

        {warehouseId && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">
                      Sản phẩm
                    </th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4 w-28">
                      Tồn kho
                    </th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4 w-28">
                      Số lượng xuất
                    </th>
                    <th className="pb-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item) => {
                    const overflow =
                      item.stock > 0 && item.quantity > item.stock;

                    return (
                      <tr key={item.id}>
                        <td className="py-3 pr-4">
                          <select
                            value={item.productId}
                            onChange={(e) =>
                              handleProductChange(item.id, e.target.value)
                            }
                            disabled={loadingProducts}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 disabled:bg-gray-50 disabled:text-gray-400"
                          >
                            <option value="">
                              {loadingProducts
                                ? "Đang tải sản phẩm..."
                                : "-- Chọn sản phẩm --"}
                            </option>
                            {products.map((p: any) => (
                              <option key={p.id} value={p.id}>
                                {p.name || p.productName}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 pr-4">
                          <input
                            type="number"
                            value={item.stock}
                            readOnly
                            className={`w-full px-3 py-2 text-sm border rounded-xl bg-gray-50 ${
                              item.stock === 0
                                ? "text-red-400 border-red-200"
                                : "text-gray-500 border-gray-200"
                            }`}
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(
                                item.id,
                                "quantity",
                                Number(e.target.value),
                              )
                            }
                            className={`w-full px-3 py-2 text-sm border rounded-xl focus:ring-2 focus:ring-indigo-300 ${
                              overflow
                                ? "border-red-300 bg-red-50 text-red-600"
                                : ""
                            }`}
                          />
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => removeRow(item.id)}
                            disabled={items.length === 1}
                            className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <button
              onClick={addRow}
              disabled={loadingProducts || !warehouseId}
              className="mt-4 w-full flex items-center justify-center gap-2 py-3 border border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40"
            >
              <Plus size={16} /> Thêm dòng hàng hóa
            </button>
          </>
        )}
      </div>
    </div>
  );
}
