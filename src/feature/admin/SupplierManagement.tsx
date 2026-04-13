import { useState, useEffect } from "react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { supplierApi } from "../../api/SupplierApi";

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchSuppliers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await supplierApi.getSuppliers();
      const rawData = res.data || res;

      const mapped = rawData.map((s: any, index: number) => ({
        id: s.id,
        name: s.name || "Không có",
        contactPerson: s.contactPerson || "Không có",
        email: s.email || "Không có",
        phone: s.phone || "Không có",
        address: s.address || "Không có",
        status: s.isActive ? "Hoạt động" : "Không hoạt động",
      }));

      setSuppliers(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải nhà cung cấp");
      console.error(err);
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

  const canModify = (row: any) => {
    return row.status === "Hoạt động";
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể chỉnh sửa nhà cung cấp này!");
      return;
    }
    row = prepareSupplierDataForForm(row);
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const prepareSupplierDataForForm = (row: any) => {
    const santitized = (val: any) => (val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: santitized(row.name),
      contactPerson: santitized(row.contactPerson),
      email: santitized(row.email),
      phone: santitized(row.phone),
      address: santitized(row.address),
    };
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể xóa nhà cung cấp này!");
      return;
    }

    if (
      !window.confirm(`Bạn có chắc muốn xóa nhà cung cấp "${row.name}" không?`)
    ) {
      return;
    }

    try {
      await supplierApi.deleteSupplier(row.id);
      alert(" ✅ Xóa thành công!");
      fetchSuppliers();
    } catch (err: any) {
      alert(" ❌ " + (err.response?.data?.message || "Xóa thất bại!"));
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        name: data.name?.trim(),
        email: data.email?.trim() || null,
        contactPerson: data.contactPerson?.trim() || null,
        phone: data.phone?.trim() || null,
        address: data.address?.trim() || null,
      };

      if (editingItem?.id) {
        await supplierApi.updateSupplier(editingItem.id, payload);
        alert(" ✅ Cập nhật thành công!");
      } else {
        await supplierApi.createSupplier(payload);
        alert(" ✅ Thêm thành công!");
      }

      setIsModalOpen(false);
      fetchSuppliers();
    } catch (err: any) {
      alert(" ❌ " + (err.response?.data?.message || "Lỗi khi lưu!"));
    } finally {
      setSubmitting(false);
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
          { key: "contactPerson", label: "Người liên hệ" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Số điện thoại" },
          { key: "address", label: "Địa chỉ" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={suppliers}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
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
          { key: "contactPerson", label: "Người liên hệ", type: "text" },

          { key: "email", label: "Email", type: "email" },
          {
            key: "phone",
            label: "Số điện thoại",
            type: "text",
          },
          { key: "address", label: "Địa chỉ", type: "textarea" },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
