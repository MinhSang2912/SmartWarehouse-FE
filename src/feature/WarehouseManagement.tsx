import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import AdminModalForm from "../components/admin/ModalForm";
import { warehouseApi } from "../api/WarehouseApi";

export default function WarehouseManagement() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const res = await warehouseApi.getWarehouses();
      const mapped = res.map((w: any) => ({
        id: w.id,
        name: w.name,
        address: w.address,
        maxStock: w.maxStock,
      }));
      setWarehouses(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải kho hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingItem) {
        console.log("Cập nhật kho hàng:", data);
        // await warehouseApi.updateWarehouse(editingItem.id, data);
      } else {
        console.log("Thêm kho hàng:", data);
        // await warehouseApi.createWarehouse(data);
      }
      fetchWarehouses();
    } catch (err) {
      alert("Có lỗi khi lưu kho hàng");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchWarehouses}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Thêm kho hàng
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Tên kho" },
          { key: "address", label: "Địa chỉ" },
          { key: "maxStock", label: "Sức chứa tối đa" },
        ]}
        data={warehouses}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={(row) => console.log("Delete warehouse", row)}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa kho hàng" : "Thêm kho hàng mới"}
        fields={[
          { key: "name", label: "Tên kho", type: "text", required: true },
          {
            key: "address",
            label: "Địa chỉ",
            type: "textarea",
            required: true,
          },
          {
            key: "maxStock",
            label: "Sức chứa (sản phẩm)",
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
