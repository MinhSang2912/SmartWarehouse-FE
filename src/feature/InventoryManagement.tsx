import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import AdminModalForm from "../components/admin/ModalForm";
import { inventoryApi } from "../api/InventoryApi";

export default function InventoryManagement() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await inventoryApi.getInventories();
      const rawData = res.data || res;

      const mapped = rawData.map((item: any, index: number) => ({
        index: index + 1,
        product: item.product,
        warehouse: item.warehouse,
        quantity: item.quantity,
      }));

      setInventory(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải tồn kho");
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

  const handleEdit = (row: any) => {
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa tồn kho của sản phẩm "${row.productName}" không?`,
      )
    ) {
      return;
    }

    try {
      await inventoryApi.deleteInventory(row.id);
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
        product: data.product,
        warehouse: data.warehouse,
        currentStock: Number(data.currentStock) || 0,
      };

      if (editingItem?.id) {
        await inventoryApi.updateInventory(editingItem.id, payload);
        alert("Cập nhật tồn kho thành công!");
      } else {
        await inventoryApi.createInventory(payload);
        alert("Thêm tồn kho thành công!");
      }

      setIsModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data?.message || "Lỗi khi lưu tồn kho!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          Quản lý tồn kho
        </h2>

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
          { key: "index", label: "STT" },
          { key: "product", label: "Tên sản phẩm" },
          { key: "warehouse", label: "Kho hàng" },
          { key: "quantity", label: "Tồn hiện tại" },
        ]}
        data={inventory}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete} // ← Đã kết nối xóa
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa tồn kho" : "Cập nhật tồn kho"}
        fields={[
          {
            key: "productName",
            label: "Tên sản phẩm",
            type: "text",
            required: true,
          },
          { key: "sku", label: "SKU", type: "text", required: true },
          {
            key: "warehouseName",
            label: "Kho hàng",
            type: "text",
            required: true,
          },
          {
            key: "currentStock",
            label: "Số lượng tồn hiện tại",
            type: "number",
            required: true,
          },
          {
            key: "minThreshold",
            label: "Ngưỡng tối thiểu",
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
