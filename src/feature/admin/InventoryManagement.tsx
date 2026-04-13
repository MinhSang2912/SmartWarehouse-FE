import { useState, useEffect } from "react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { inventoryApi } from "../../api/InventoryApi";
import { productApi } from "../../api/ProductApi";
import { warehouseApi } from "../../api/WarehouseApi";

export default function InventoryManagement() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Inventory
  const fetchInventory = async () => {
    setLoading(true);
    setError(null);

    try {
      // Gọi song song 3 API để nhanh hơn
      const [inventoryRes, productRes, warehouseRes] = await Promise.all([
        inventoryApi.getInventories(),
        productApi.getProducts(),
        warehouseApi.getWarehouses(),
      ]);

      const rawInventory = inventoryRes.data || inventoryRes;
      const productList = productRes.data || productRes;
      const warehouseList = warehouseRes.data || warehouseRes;

      // Tạo Map để tìm nhanh hơn (tối ưu performance)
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
          productId: item.productId || item.product, // Guid
          productName: product?.name || "Không có sản phẩm",
          warehouseId: item.warehouseId || item.warehouse, // int
          warehouseName: warehouse?.name || "Không có kho",
          quantity: item.quantity || 0,
          status: item.isActive ? "Hoạt động" : "Không hoạt động",
        };
      });

      const sorted = (mapped as { warehouseName: string }[]).sort((a, b) =>
        a.warehouseName.localeCompare(b.warehouseName, "vi"),
      );

      setProducts(productList); // Lưu lại để dùng trong Select
      setWarehouses(warehouseList);
      setInventory(sorted);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải dữ liệu tồn kho");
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

  const canModify = (row: any) => {
    return row.status === "Hoạt động";
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể xóa tồn kho này!");
      return;
    }
    if (!window.confirm(`Bạn có chắc muốn xóa tồn kho của này không?`)) return;

    const payload = {
      warehouseId: row.warehouseId,
      productId: row.productId,
      quantity: row.quantity || 0,
    };
    try {
      await inventoryApi.deleteInventory(payload);
      alert("Xóa thành công!");
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        warehouseId: Number(data.warehouseId),
        productId: data.productId, // Guid nên giữ nguyên string
        quantity: Number(data.quantity) || 0,
      };

      const response = await inventoryApi.updateInventory(payload);
      alert(response.message || "Cập nhật tồn kho thành công!");

      setIsModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data || "Cập nhật tồn kho thất bại!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchInventory}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Cập nhật tồn kho
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "warehouseName", label: "Kho hàng" },
          { key: "productName", label: "Tên sản phẩm" },
          { key: "quantity", label: "Tồn hiện tại" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={inventory}
        loading={loading}
        error={error}
        onDelete={handleDelete}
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
                value: p.id, // Guid
                label: `${p.name} (${p.sku || "N/A"})`,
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
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
