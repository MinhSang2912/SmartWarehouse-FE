import { useState, useEffect } from "react";
import { Plus, Trash2, Save, AlertTriangle } from "lucide-react";
import { exportApi } from "../../api/ExportApi";
import { productApi } from "../../api/ProductApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { inventoryApi } from "../../api/InventoryApi";
import { useAuthStore } from "../../store/authStore";

interface ExportItem {
  id: number;
  productId: string;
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

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const wRes = await warehouseApi.getWarehouses();
        const all: any[] = wRes.data || wRes;
        setWarehouses(all.filter((w) => w.isActive === true));
      } catch (err) {
        console.error("Lỗi tải danh sách kho:", err);
      } finally {
        setLoadingDropdowns(false);
      }
    };
    fetchWarehouses();
  }, []);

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

  useEffect(() => {
    if (warehouseId) {
      setItems([{ id: Date.now(), productId: "", stock: 0, quantity: 1 }]);
    }
  }, [warehouseId]);

  const handleProductChange = async (rowId: number, productId: string) => {
    updateItem(rowId, "productId", productId);
    updateItem(rowId, "stock", 0);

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
      alert("Vui lòng chọn kho xuất.");
      return;
    }
    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      alert("Vui lòng chọn sản phẩm và nhập số lượng xuất hợp lệ.");
      return;
    }
    if (hasOverflow) {
      alert("Số lượng xuất đang vượt quá tồn kho hiện tại. Vui lòng kiểm tra lại.");
      return;
    }

    setSubmitting(true);
    try {
      const code = generateExportCode();
      await exportApi.createExport({
        userId: user?.id,
        Code: code,
        warehouseId: Number(warehouseId),
        description: description.trim(),
        status: "Pending",
        exportDetails: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      });

      alert(`Đã lập phiếu xuất kho thành công. Mã phiếu: ${code}`);

      setWarehouseId("");
      setDescription("");
      setProducts([]);
      setItems([{ id: Date.now(), productId: "", stock: 0, quantity: 1 }]);
    } catch (err: any) {
      alert(err.response?.data || "Không thể tạo phiếu xuất kho.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDropdowns) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-slate-400">
        <div className="w-5 h-5 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mr-3" />
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {hasOverflow && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertTriangle size={16} className="shrink-0" />
          <span>
            Số lượng xuất vượt quá tồn kho khả dụng. Vui lòng điều chỉnh trước khi
            gửi phiếu.
          </span>
        </div>
      )}

      {/* Thông tin phiếu xuất */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="text-sm font-semibold text-slate-800">
            Thông tin phiếu xuất
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200/70 rounded-lg text-slate-500">
              Người lập:{" "}
              <strong className="text-slate-700 font-medium">
                {user?.username || "—"}
              </strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200/70 rounded-lg text-slate-500">
              Ngày lập:{" "}
              <strong className="text-slate-700 font-medium">
                {new Date().toLocaleDateString("vi-VN")}
              </strong>
            </span>
            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
              Chờ duyệt
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Kho xuất <span className="text-red-500">*</span>
            </label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
            >
              <option value="">-- Chọn kho xuất --</option>
              {warehouses.map((w: any) => (
                <option key={w.id} value={w.id}>
                  {w.name || w.warehouseName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Ghi chú / Lý do xuất
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ví dụ: Xuất giao đơn hàng, điều chuyển kho..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Danh sách hàng hóa xuất */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">
          Danh sách hàng hóa xuất
        </h3>

        {!warehouseId ? (
          <div className="px-4 py-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-sm text-amber-800 flex items-center gap-2.5">
            <AlertTriangle size={16} className="text-amber-600 shrink-0" />
            <span>Vui lòng chọn kho xuất ở trên để tải danh sách sản phẩm.</span>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                      Sản phẩm
                    </th>
                    <th className="text-center text-xs font-semibold text-slate-500 px-4 py-3 w-32">
                      Tồn khả dụng
                    </th>
                    <th className="text-center text-xs font-semibold text-slate-500 px-4 py-3 w-36">
                      Số lượng xuất
                    </th>
                    <th className="px-3 py-3 w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const overflow =
                      item.stock > 0 && item.quantity > item.stock;

                    return (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <select
                            value={item.productId}
                            onChange={(e) =>
                              handleProductChange(item.id, e.target.value)
                            }
                            disabled={loadingProducts}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none disabled:bg-slate-50 disabled:text-slate-400"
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
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-block px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              item.productId && item.stock === 0
                                ? "bg-red-50 text-red-600"
                                : "bg-slate-50 text-slate-600"
                            }`}
                          >
                            {item.stock.toLocaleString("vi-VN")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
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
                            className={`w-full px-3 py-2 text-sm border rounded-xl outline-none text-center focus:ring-4 ${
                              overflow
                                ? "border-red-300 bg-red-50 text-red-600 focus:ring-red-500/10"
                                : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10"
                            }`}
                          />
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            onClick={() => removeRow(item.id)}
                            disabled={items.length === 1}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Xóa dòng"
                          >
                            <Trash2 size={15} />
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
              className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/40 transition-colors disabled:opacity-40"
            >
              <Plus size={15} />
              Thêm dòng sản phẩm
            </button>

            <div className="mt-6 pt-5 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={submitting || hasOverflow}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60 shadow-sm transition-colors"
              >
                <Save size={16} />
                {submitting ? "Đang gửi phiếu..." : "Gửi phiếu xuất kho"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
