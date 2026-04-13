import { useState, useEffect } from "react";
import DataTable from "../../components/admin/DataTable";
import { categoryApi } from "../../api/CategoryApi";
import AdminModalForm from "../../components/admin/ModalForm";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [, setDeletingId] = useState<number | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await categoryApi.getCategories();
      const rawData = res.data || res;

      const mapped = rawData.map((c: any, index: number) => ({
        id: c.id,
        name: c.name || "Không có",
        description: c.description || "Không có",
        status: c.isActive ? "Hoạt động" : "Không hoạt động",
      }));

      setCategories(mapped);
    } catch (err: any) {
      setError(" ❌ " + (err.response?.data?.message || "Lỗi tải danh mục"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể chỉnh sửa danh mục này!");
      return;
    }
    row = prepareCategoryDataForForm(row);
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const prepareCategoryDataForForm = (row: any) => {
    const santitized = (val: any) => (val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: santitized(row.name),
      description: santitized(row.description),
    };
  };

  const canModify = (row: any) => {
    return row.status === "Hoạt động";
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert(" ❌ Bạn không thể xóa danh mục này!");
      return;
    }

    if (
      !window.confirm(`Bạn có chắc chắn muốn xóa danh mục ${row.name} không?`)
    ) {
      return;
    }

    setDeletingId(row.id);
    try {
      await categoryApi.deleteCategory(row.id);
      alert("✅ Xóa danh mục thành công!");
      fetchCategories(); // Refresh danh sách
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || "Không thể xóa danh mục này!";
      alert(" ❌ " + msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    console.log(editingItem);
    try {
      const payload = {
        name: data.name?.trim(),
        description: data.description?.trim() || null,
      };

      if (editingItem?.id) {
        // Cập nhật danh mục
        await categoryApi.updateCategory(editingItem.id, payload);
        alert("✅ Cập nhật danh mục thành công!");
      } else {
        // Tạo mới danh mục
        await categoryApi.createCategory(payload);
        alert(" ✅ Thêm danh mục thành công!");
      }

      setIsModalOpen(false);
      fetchCategories(); // Refresh danh sách
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Lỗi khi lưu danh mục";
      alert(" ❌ " + msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchCategories}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Thêm danh mục
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Tên danh mục" },
          { key: "description", label: "Mô tả" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={categories}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
        fields={[
          { key: "name", label: "Tên danh mục", type: "text", required: true },
          {
            key: "description",
            label: "Mô tả",
            type: "textarea",
            required: false,
          },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
