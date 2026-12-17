import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { inventoryApi } from "../../api/InventoryApi";
import { productApi } from "../../api/ProductApi";
import { warehouseApi } from "../../api/WarehouseApi";

export default function InventoryManagement() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);

    try {
      const [inventoryRes, productRes, warehouseRes] = await Promise.all([
        inventoryApi.getInventories(),
        productApi.getProducts(),
        warehouseApi.getWarehouses(),
      ]);

      const rawInventory = inventoryRes.data || inventoryRes || [];
      const productList = productRes.data || productRes || [];
      const warehouseList = warehouseRes.data || warehouseRes || [];

      const productMap = new Map<string, any>(
        productList.map((p: any) => [p.id, p]),
      );
      const warehouseMap = new Map<number, any>(
        warehouseList.map((w: any) => [w.id, w]),
      );

      const mapped = rawInventory.map((item: any) => {
        const product = productMap.get(item.productId);
        const warehouse = warehouseMap.get(item.warehouseId);

        return {
          productId: item.productId || item.product,
          productName: product?.name || "—",
          warehouseId: item.warehouseId || item.warehouse,
          warehouseName: warehouse?.name || "—",
          quantity: item.quantity || 0,
          status: item.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
        };
      });

      const sorted = [...mapped].sort((a, b) =>
        a.warehouseName.localeCompare(b.warehouseName, "vi"),
      );

      setProducts(productList);
      setWarehouses(warehouseList);
      setInventory(sorted);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải dữ liệu tồn kho.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const canModify = (row: any) => row.status === "Đang hoạt động";

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa bản ghi tồn kho đã ngừng hoạt động.");
      return;
    }
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa bản ghi tồn kho của "${row.productName}" tại "${row.warehouseName}" không?`,
      )
    ) {
      return;
    }

    const payload = {
      warehouseId: row.warehouseId,
      productId: row.productId,
      quantity: row.quantity || 0,
    };
    try {
      await inventoryApi.deleteInventory(payload);
      alert("Đã xóa bản ghi tồn kho thành công.");
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa bản ghi tồn kho.");
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        warehouseId: Number(data.warehouseId),
        productId: data.productId,
        quantity: Number(data.quantity) || 0,
      };

      const response = await inventoryApi.updateInventory(payload);
      alert(response.message || "Cập nhật tồn kho thành công.");

      setIsModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data || "Không thể cập nhật tồn kho.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = inventory.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch =
      item.productName.toLowerCase().includes(q) ||
      item.warehouseName.toLowerCase().includes(q);
    const matchWh =
      warehouseFilter === "all" ||
      String(item.warehouseId) === String(warehouseFilter);
    return matchSearch && matchWh;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-52 max-w-sm">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên sản phẩm, kho..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="all">Tất cả kho</option>
            {warehouses
              .filter((w: any) => w.isActive)
              .map((w: any) => (
                <option key={w.id} value={String(w.id)}>
                  {w.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchInventory}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors shadow-sm"
          >
            <Plus size={15} />
            Cập nhật tồn kho
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "warehouseName", label: "Kho hàng" },
          {
            key: "productName",
            label: "Tên sản phẩm",
            render: (val: string) => (
              <span className="font-medium text-slate-900">{val}</span>
            ),
          },
          {
            key: "quantity",
            label: "Số lượng tồn",
            align: "right",
            render: (val: number) => (
              <span className="font-semibold text-slate-900">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          { key: "status", label: "Trạng thái" },
        ]}
        data={filtered}
        loading={loading}
        error={error}
        onDelete={handleDelete}
        canDelete={canModify}
        emptyText="Không có dữ liệu tồn kho"
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa tồn kho" : "Cập nhật tồn kho"}
        fields={[
          {
            key: "warehouseId",
            label: "Kho hàng",
            type: "select",
            required: true,
            options: warehouses
              .filter((w: any) => w.isActive)
              .map((w: any) => ({
                value: w.id,
                label: w.name,
              })),
          },
          {
            key: "productId",
            label: "Sản phẩm",
            type: "select",
            required: true,
            options: products
              .filter((p: any) => p.isActive)
              .map((p: any) => ({
                value: p.id,
                label: `${p.name} (${p.sku || "Chưa có SKU"})`,
              })),
          },
          {
            key: "quantity",
            label: "Số lượng tồn kho",
            type: "number",
            required: true,
          },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu thay đổi"}
      />
    </div>
  );
}
