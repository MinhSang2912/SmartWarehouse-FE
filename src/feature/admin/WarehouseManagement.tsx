import { useState, useEffect } from "react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { warehouseApi } from "../../api/WarehouseApi";

export default function WarehouseManagement() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchWarehouses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await warehouseApi.getWarehouses();
      const rawData = res.data || res;

      const mapped = rawData.map((w: any, index: number) => ({
        id: w.id,
        name: w.name || "Không có",
        address: w.address || "Không có",
        description: w.description || "Không có",
        maxStock: w.maxStock || 0,
        currentStock: w.currentStock || 0,
        status: w.isActive ? "Hoạt động" : "Không hoạt động",
      }));

      setWarehouses(mapped);
    } catch (err: any) {
      setError(" ❌ " + (err.response?.data?.message || "Lỗi tải kho hàng"));
      console.error(err);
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

  const canModify = (row: any) => {
    return row.status === "Hoạt động";
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể chỉnh sửa kho hàng này!");
      return;
    }
    row = prepareWarehouseDataForForm(row);
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const prepareWarehouseDataForForm = (row: any) => {
    const santitized = (val: any) => (val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: santitized(row.name),
      address: santitized(row.address),
      description: santitized(row.description),
      maxStock: row.maxStock || 0,
    };
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể xóa kho hàng này!");
      return;
    }
    if (!window.confirm(`Bạn có chắc muốn xóa kho hàng "${row.name}" không?`)) {
      return;
    }

    try {
      await warehouseApi.deleteWarehouse(row.id);
      alert(" ✅ Xóa thành công!");
      fetchWarehouses();
    } catch (err: any) {
      alert(" ❌ " + (err.response?.data?.message || "Xóa thất bại!"));
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        name: data.name?.trim(),
        address: data.address?.trim(),
        description: data.description?.trim(),
        maxStock: Number(data.maxStock) || 0,
      };

      if (editingItem?.id) {
        await warehouseApi.updateWarehouse(editingItem.id, payload);
        alert(" ✅ Cập nhật thành công!");
      } else {
        await warehouseApi.createWarehouse(payload);
        alert(" ✅ Thêm thành công!");
      }

      setIsModalOpen(false);
      fetchWarehouses();
    } catch (err: any) {
      alert(" ❌ " + (err.response?.data?.message || "Lỗi khi lưu kho hàng!"));
    } finally {
      setSubmitting(false);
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
          { key: "description", label: "Mô tả" },
          { key: "maxStock", label: "Sức chứa tối đa" },
          { key: "currentStock", label: "Tồn kho hiện tại" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={warehouses}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete} // ← Đã kết nối xóa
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
          { key: "description", label: "Mô tả", type: "textarea" },

          {
            key: "maxStock",
            label: "Sức chứa (sản phẩm)",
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
