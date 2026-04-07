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

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await inventoryApi.getInventories();
      const mapped = res.map((item: any, index: number) => ({
        index: index + 1,
        productName: item.product,
        warehouseName: item.warehouse,
        quantity: item.quantity,
      }));
      setInventory(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải tồn kho");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  //   const handleAdd = () => {
  //     setEditingItem(null);
  //     setIsModalOpen(true);
  //   };

  const handleEdit = (row: any) => {
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingItem) {
        console.log("Cập nhật tồn kho:", data);
        // await inventoryApi.updateInventory(editingItem.id, data);
      } else {
        console.log("Thêm tồn kho:", data);
        // await inventoryApi.createInventory(data);
      }
      fetchInventory();
    } catch (err) {
      alert("Có lỗi khi lưu tồn kho");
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
          {/* <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Cập nhật tồn kho
          </button> */}
        </div>
      </div>

      <DataTable
        columns={[
          { key: "index", label: "STT" },
          { key: "productName", label: "Tên sản phẩm" },
          { key: "warehouseName", label: "Kho hàng" },
          { key: "quantity", label: "Tồn hiện tại" },
        ]}
        data={inventory}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={(row) => console.log("Delete inventory", row)}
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
      />
    </div>
  );
}
