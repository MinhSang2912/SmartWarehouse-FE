import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Save } from "lucide-react";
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
  id: number;
  name?: string;
  productName?: string;
  price?: number;
  unitPrice?: number;
  supplierId?: number | string;
  supplier_id?: number | string;
  supplier?: string | { id?: number; name?: string };
  isActive?: boolean;
}

interface Warehouse {
  id: number;
  name: string;
  isActive: boolean;
}

interface Supplier {
  id: number;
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
  const [description, setDescription] = useState("");
  const [receivedDate, setReceivedDate] = useState(
    new Date().toISOString().slice(0, 16),
  );
  const [receiverName, setReceiverName] = useState(user?.username || "");
  const [carrierName, setCarrierName] = useState("");
  const [approverName, setApproverName] = useState("");
  const [items, setItems] = useState<ImportItem[]>([
    { id: Date.now(), productId: "", quantity: 1, unitPrice: 0 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Tải dữ liệu dropdown khi mount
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

  // Lọc sản phẩm theo nhà cung cấp đang chọn
  // API trả về product.supplier là string tên NCC (vd: "Công ty TNHH...")
  const filteredProducts = useMemo(() => {
    if (!supplierId) return [];

    const selectedSupplier = suppliers.find(
      (s) => String(s.id) === String(supplierId),
    );
    if (!selectedSupplier) return [];

    const selectedName = (
      selectedSupplier.name ||
      selectedSupplier.supplierName ||
      ""
    )
      .trim()
      .toLowerCase();

    return products.filter((p) => {
      if (!p.supplier) return false;

      // Trường hợp supplier là string tên
      if (typeof p.supplier === "string") {
        return p.supplier.trim().toLowerCase() === selectedName;
      }

      // Trường hợp supplier là object { id, name }
      if (typeof p.supplier === "object") {
        const obj = p.supplier as { id?: number; name?: string };
        if (obj.id !== undefined) return String(obj.id) === String(supplierId);
        if (obj.name !== undefined)
          return obj.name.trim().toLowerCase() === selectedName;
      }

      return false;
    });
  }, [products, supplierId, suppliers]);

  // Tạo mã phiếu tự động theo ngày + timestamp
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

  // Thêm dòng hàng hóa mới
  const addRow = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), productId: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  // Xóa dòng hàng hóa (không cho xóa nếu chỉ còn 1 dòng)
  const removeRow = (id: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Cập nhật field của dòng hàng hóa; tự điền đơn giá khi chọn sản phẩm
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
          // Ưu tiên unitPrice, fallback sang price (tùy API)
          newItem.unitPrice = found?.unitPrice ?? found?.price ?? 0;
        }

        return newItem;
      }),
    );
  };

  // Tính tổng giá trị phiếu
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  // Đổi NCC → reset danh sách hàng hóa
  const handleSupplierChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSupplierId(e.target.value);
    setItems([{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }]);
  };

  // Validate và gửi phiếu nhập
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
        description: description.trim(),
        receivedDate: new Date(receivedDate).toISOString(),
        receiverName: receiverName.trim(),
        carrierName: carrierName.trim(),
        approverName: approverName.trim(),
        importDetails: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      };
      console.log(payload);

      await importApi.createImport(payload);

      alert(`✅ Lập phiếu nhập kho thành công!\nMã phiếu: ${autoCode}`);

      // Reset toàn bộ form
      setWarehouseId("");
      setSupplierId("");
      setDescription("");
      setReceivedDate(new Date().toISOString().slice(0, 16));
      setReceiverName(user?.username || "");
      setCarrierName("");
      setApproverName("");
      setItems([{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }]);
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Lỗi khi tạo phiếu nhập"));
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
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Lập phiếu nhập kho
          </h2>
          <p className="text-sm text-gray-400">
            Người lập:{" "}
            <span className="font-medium text-gray-600">{user?.username}</span>
          </p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save size={16} />
          {submitting ? "Đang lưu..." : "Lưu phiếu nhập"}
        </button>
      </div>

      {/* Thông tin phiếu */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-700 mb-5">
          Thông tin phiếu nhập
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Mã phiếu nhập
            </label>
            <input
              type="text"
              value="Sẽ tự động tạo khi lưu"
              readOnly
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Ngày nhận hàng <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Nhà cung cấp <span className="text-red-500">*</span>
            </label>
            <select
              value={supplierId}
              onChange={handleSupplierChange}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">-- Chọn nhà cung cấp --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name || s.supplierName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Kho nhập <span className="text-red-500">*</span>
            </label>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">-- Chọn kho --</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Người nhận hàng
            </label>
            <input
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Người vận chuyển
            </label>
            <input
              type="text"
              value={carrierName}
              onChange={(e) => setCarrierName(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Người phê duyệt
            </label>
            <input
              type="text"
              value={approverName}
              onChange={(e) => setApproverName(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium text-gray-500">
              Ghi chú / Mô tả
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập ghi chú cho phiếu nhập..."
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>
      </div>

      {/* Danh sách hàng hóa */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-gray-700">
            Danh sách hàng hóa
          </h3>
          {supplierId && (
            <span className="text-xs text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full">
              {filteredProducts.length} sản phẩm từ nhà cung cấp này
            </span>
          )}
        </div>

        {!supplierId && (
          <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            ⚠️ Vui lòng chọn nhà cung cấp trước để xem danh sách sản phẩm
          </div>
        )}

        {supplierId && filteredProducts.length === 0 && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            ❌ Nhà cung cấp này chưa có sản phẩm nào trong hệ thống
          </div>
        )}

        {supplierId && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">
                      Sản phẩm
                    </th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4 w-28">
                      Số lượng
                    </th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4 w-36">
                      Đơn giá (đ)
                    </th>
                    <th className="text-left text-xs font-medium text-gray-400 pb-3 w-36">
                      Thành tiền
                    </th>
                    <th className="pb-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">
                        <select
                          value={item.productId}
                          onChange={(e) =>
                            updateItem(item.id, "productId", e.target.value)
                          }
                          disabled={
                            !supplierId || filteredProducts.length === 0
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >
                          {!supplierId ? (
                            <option value="">
                              -- Chọn nhà cung cấp trước --
                            </option>
                          ) : filteredProducts.length === 0 ? (
                            <option value="">-- Không có sản phẩm --</option>
                          ) : (
                            <>
                              <option value="">-- Chọn sản phẩm --</option>
                              {filteredProducts.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name || p.productName}
                                </option>
                              ))}
                            </>
                          )}
                        </select>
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
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <input
                          type="number"
                          min={0}
                          value={item.unitPrice}
                          readOnly
                          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-500"
                        />
                      </td>
                      <td className="py-3 text-sm font-medium text-gray-700">
                        {(item.quantity * item.unitPrice).toLocaleString(
                          "vi-VN",
                        )}{" "}
                        ₫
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
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={addRow}
              disabled={!supplierId || filteredProducts.length === 0}
              className="mt-4 w-full flex items-center justify-center gap-2 py-3 border border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-300 disabled:hover:text-gray-500 disabled:hover:bg-transparent"
            >
              <Plus size={16} /> Thêm dòng hàng hóa
            </button>

            <div className="mt-6 pt-5 border-t border-gray-100 flex justify-end">
              <div className="text-right">
                <p className="text-xs text-gray-400">Tổng giá trị phiếu nhập</p>
                <p className="text-2xl font-semibold text-indigo-600">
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
