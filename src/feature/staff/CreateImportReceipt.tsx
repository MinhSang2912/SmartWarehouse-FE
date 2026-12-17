import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Save, AlertTriangle, AlertCircle } from "lucide-react";
import { importApi } from "../../api/ImportApi";
import { productApi } from "../../api/ProductApi";
import { warehouseApi } from "../../api/WarehouseApi";
import { supplierApi } from "../../api/SupplierApi";
import { useAuthStore } from "../../store/authStore";

interface ImportItem {
  id: number;
  productId: string;
  quantity: number;
  unitPrice: number;
}

interface Product {
  id: string;
  name: string;
  sku?: string;
  price?: number;
  unit?: string;
  supplierName?: string;
  isActive?: boolean;
}

interface Warehouse {
  id: number;
  name: string;
  isActive: boolean;
}

interface Supplier {
  id: number | string;
  name?: string;
  supplierName?: string;
  isActive?: boolean;
}

export default function CreateImportReceipt() {
  const user = useAuthStore((state) => state.user);

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);

  const [warehouseId, setWarehouseId] = useState("");
  const [supplierId, setSupplierId] = useState<string>("");

  const [items, setItems] = useState<ImportItem[]>([
    { id: Date.now(), productId: "", quantity: 1, unitPrice: 0 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [pRes, wRes, sRes] = await Promise.all([
          productApi.getProducts(),
          warehouseApi.getWarehouses(),
          supplierApi.getSuppliers(),
        ]);
        setProducts(
          (pRes.data || pRes).filter((p: Product) => p.isActive !== false),
        );
        setWarehouses(
          (wRes.data || wRes).filter((w: Warehouse) => w.isActive !== false),
        );
        setSuppliers(
          (sRes.data || sRes).filter((s: Supplier) => s.isActive !== false),
        );
      } catch (err) {
        console.error("Lỗi tải dữ liệu danh mục:", err);
      } finally {
        setLoadingDropdowns(false);
      }
    };
    fetchDropdowns();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!supplierId) return [];
    const selectedSupplier = suppliers.find(
      (s) => String(s.id) === String(supplierId),
    );
    if (!selectedSupplier) return [];
    const supplierName = (
      selectedSupplier.name ||
      selectedSupplier.supplierName ||
      ""
    )
      .trim()
      .toLowerCase();
    return products.filter(
      (p) =>
        p.supplierName && p.supplierName.trim().toLowerCase() === supplierName,
    );
  }, [products, supplierId, suppliers]);

  const generateImportCode = (): string => {
    const now = new Date();
    const dateStr =
      now.getFullYear().toString().slice(-2) +
      (now.getMonth() + 1).toString().padStart(2, "0") +
      now.getDate().toString().padStart(2, "0");
    const randomStr = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `IM-${dateStr}-${randomStr}`;
  };

  const addRow = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), productId: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeRow = (id: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateItem = (
    id: number,
    field: keyof ImportItem,
    value: string | number,
  ) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const newItem = { ...i, [field]: value };
        if (field === "productId" && value) {
          const found = products.find((p) => String(p.id) === String(value));
          newItem.unitPrice = found?.price ?? 0;
        }
        return newItem;
      }),
    );
  };

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  const handleSupplierChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSupplierId(e.target.value);
    setItems([{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleSubmit = async () => {
    if (!warehouseId || !supplierId) {
      alert("Vui lòng chọn kho nhập và nhà cung cấp.");
      return;
    }
    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      alert("Vui lòng chọn sản phẩm và nhập số lượng hợp lệ.");
      return;
    }

    const autoCode = generateImportCode();
    setSubmitting(true);

    try {
      const payload = {
        code: autoCode,
        userId: user?.id || 0,
        supplierId: Number(supplierId),
        warehouseId: Number(warehouseId),
        status: "Pending",
        description: "",
        receivedDate: null,
        receiver: "",
        carrier: "",
        approver: "",
        importDetails: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      };

      await importApi.createImport(payload);
      alert(`Đã lập phiếu nhập kho thành công. Mã phiếu: ${autoCode}`);

      setWarehouseId("");
      setSupplierId("");
      setItems([{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }]);
    } catch (err: any) {
      alert(err.response?.data || "Không thể tạo phiếu nhập kho.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDropdowns)
    return (
      <div className="flex items-center justify-center py-20 text-sm text-slate-400">
        <div className="w-5 h-5 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin mr-3" />
        Đang tải dữ liệu...
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Thông tin chung */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="text-sm font-semibold text-slate-800">
            Thông tin phiếu nhập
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Mã phiếu
            </label>
            <input
              type="text"
              value="Tự động tạo khi lưu"
              readOnly
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-400 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Nhà cung cấp <span className="text-red-500">*</span>
            </label>
            <select
              value={supplierId}
              onChange={handleSupplierChange}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
            >
              <option value="">-- Chọn nhà cung cấp --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name || s.supplierName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              Kho nhập <span className="text-red-500">*</span>
            </label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
            >
              <option value="">-- Chọn kho nhập --</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Danh sách hàng hóa */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Danh sách hàng hóa nhập
          </h3>
          {supplierId && filteredProducts.length > 0 && (
            <span className="text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
              {filteredProducts.length} mặt hàng khả dụng
            </span>
          )}
        </div>

        {!supplierId ? (
          <div className="px-4 py-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-sm text-amber-800 flex items-center gap-2.5">
            <AlertTriangle size={16} className="text-amber-600 shrink-0" />
            <span>
              Vui lòng chọn nhà cung cấp ở trên để hiển thị danh sách sản phẩm
              tương ứng.
            </span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-4 py-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0" />
            <span>Nhà cung cấp này hiện chưa có sản phẩm nào trong hệ thống.</span>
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
                    <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 w-32">
                      Số lượng
                    </th>
                    <th className="text-right text-xs font-semibold text-slate-500 px-4 py-3 w-36">
                      Đơn giá (₫)
                    </th>
                    <th className="text-right text-xs font-semibold text-slate-500 px-4 py-3 w-40">
                      Thành tiền
                    </th>
                    <th className="px-3 py-3 w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <select
                          value={item.productId}
                          onChange={(e) =>
                            updateItem(item.id, "productId", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white"
                        >
                          <option value="">-- Chọn sản phẩm --</option>
                          {filteredProducts.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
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
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none text-center"
                        />
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 font-medium">
                        {item.unitPrice.toLocaleString("vi-VN")} ₫
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">
                        {(item.quantity * item.unitPrice).toLocaleString(
                          "vi-VN",
                        )}{" "}
                        ₫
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
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={addRow}
              className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/40 transition-colors"
            >
              <Plus size={15} />
              Thêm dòng sản phẩm
            </button>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Tổng giá trị ước tính</p>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">
                  {total.toLocaleString("vi-VN")} ₫
                </p>
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60 shadow-sm transition-colors"
              >
                <Save size={16} />
                {submitting ? "Đang gửi phiếu..." : "Gửi phiếu nhập kho"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
