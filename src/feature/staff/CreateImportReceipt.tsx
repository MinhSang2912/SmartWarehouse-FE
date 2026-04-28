import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Save, PackageCheck } from "lucide-react";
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
        console.error("Lỗi tải dropdown:", err);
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
      alert("❌ Vui lòng chọn kho và nhà cung cấp");
      return;
    }
    if (items.some((i) => !i.productId || i.quantity <= 0)) {
      alert("❌ Vui lòng chọn sản phẩm và nhập số lượng hợp lệ");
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
      alert(`✅ Lập phiếu nhập kho thành công!\nMã phiếu: ${autoCode}`);

      setWarehouseId("");
      setSupplierId("");
      setItems([{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }]);
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi tạo phiếu nhập"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDropdowns)
    return (
      <div className="flex justify-center py-12 text-gray-400">
        Đang tải dữ liệu...
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <PackageCheck size={20} className="text-indigo-500" />
            Lập phiếu nhập kho
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">
            Người lập:{" "}
            <span className="font-medium text-gray-600">{user?.username}</span>
          </p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-60 shadow-sm transition-all active:scale-95"
        >
          <Save size={16} />
          {submitting ? "Đang lưu..." : "Lưu phiếu nhập"}
        </button>
      </div>

      {/* Thông tin cơ bản */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block" />
          Thông tin phiếu nhập
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Mã phiếu - readonly */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">
              Mã phiếu
            </label>
            <input
              type="text"
              value="Tự động tạo khi lưu"
              readOnly
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed"
            />
          </div>

          {/* Nhà cung cấp */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">
              Nhà cung cấp <span className="text-red-500">*</span>
            </label>
            <select
              value={supplierId}
              onChange={handleSupplierChange}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none"
            >
              <option value="">-- Chọn nhà cung cấp --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name || s.supplierName}
                </option>
              ))}
            </select>
          </div>

          {/* Kho nhập */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">
              Kho nhập <span className="text-red-500">*</span>
            </label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none"
            >
              <option value="">-- Chọn kho --</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Info chips - các trường còn lại tự động */}
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg text-xs text-gray-500 border border-gray-100">
            <span className="text-gray-400">Người lập:</span>
            <span className="font-medium text-gray-700">
              {user?.username || "--"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg text-xs text-gray-500 border border-gray-100">
            <span className="text-gray-400">Ngày tạo:</span>
            <span className="font-medium text-gray-700">
              {new Date().toLocaleDateString("vi-VN")}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 rounded-lg text-xs border border-indigo-100">
            <span className="text-indigo-400">Trạng thái:</span>
            <span className="font-medium text-indigo-600">Chờ duyệt</span>
          </div>
        </div>
      </div>

      {/* Danh sách hàng hóa */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block" />
            Danh sách hàng hóa
          </h3>
          {supplierId && filteredProducts.length > 0 && (
            <span className="text-xs text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              {filteredProducts.length} sản phẩm
            </span>
          )}
        </div>

        {!supplierId ? (
          <div className="px-4 py-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 flex items-center gap-2">
            <span>⚠️</span>
            <span>
              Vui lòng chọn nhà cung cấp trước để xem danh sách sản phẩm
            </span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-4 py-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
            <span>❌</span>
            <span>Nhà cung cấp này chưa có sản phẩm nào trong hệ thống</span>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">
                      Sản phẩm
                    </th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 w-32">
                      Số lượng
                    </th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3 w-36">
                      Đơn giá (₫)
                    </th>
                    <th className="text-right text-xs font-semibold text-gray-500 px-4 py-3 w-36">
                      Thành tiền
                    </th>
                    <th className="px-4 py-3 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3">
                        <select
                          value={item.productId}
                          onChange={(e) =>
                            updateItem(item.id, "productId", e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none"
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
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none text-center"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          value={item.unitPrice}
                          readOnly
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed"
                        />
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                        {(item.quantity * item.unitPrice).toLocaleString(
                          "vi-VN",
                        )}{" "}
                        ₫
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => removeRow(item.id)}
                          disabled={items.length === 1}
                          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 disabled:cursor-not-allowed transition-colors"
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
              className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-gray-300 rounded-xl text-sm text-gray-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all"
            >
              <Plus size={15} /> Thêm sản phẩm
            </button>

            <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
              <div className="text-right">
                <p className="text-xs text-gray-400 mb-1">
                  Tổng giá trị phiếu nhập
                </p>
                <p className="text-2xl font-bold text-indigo-600">
                  {total.toLocaleString("vi-VN")} ₫
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
