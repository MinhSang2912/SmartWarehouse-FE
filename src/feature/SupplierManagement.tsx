import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import AdminModalForm from "../components/admin/ModalForm";
import { supplierApi } from "../api/SupplierApi";

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await supplierApi.getSuppliers();
      const mapped = res.map((s: any) => ({
        id: s.id,
        name: s.name,
        email: s.email || "Không có",
        phone: s.phone || "Không có",
        address: s.address || "Không có",
      }));
      setSuppliers(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải nhà cung cấp");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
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
        console.log("Cập nhật nhà cung cấp:", data);
        // await supplierApi.updateSupplier(editingItem.id, data);
      } else {
        console.log("Thêm nhà cung cấp:", data);
        // await supplierApi.createSupplier(data);
      }
      fetchSuppliers();
    } catch (err) {
      alert("Có lỗi khi lưu nhà cung cấp");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchSuppliers}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Thêm nhà cung cấp
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Tên nhà cung cấp" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Số điện thoại" },
          { key: "address", label: "Địa chỉ" },
        ]}
        data={suppliers}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={(row) => console.log("Delete supplier", row)}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa nhà cung cấp" : "Thêm nhà cung cấp mới"}
        fields={[
          {
            key: "name",
            label: "Tên nhà cung cấp",
            type: "text",
            required: true,
          },
          { key: "email", label: "Email", type: "email", required: true },
          {
            key: "phone",
            label: "Số điện thoại",
            type: "text",
            required: true,
          },
          { key: "address", label: "Địa chỉ", type: "textarea" },
          { key: "website", label: "Website", type: "text" },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
