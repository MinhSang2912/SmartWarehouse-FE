import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import { categoryApi } from "../api/CategoryApi";
import AdminModalForm from "../components/admin/ModalForm";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await categoryApi.getCategories();
      const rawData = res.data || res; // hỗ trợ cả axios và fetch

      const mapped = rawData.map((c: any, index: number) => ({
        index: index + 1,
        id: c.id,
        name: c.name || "Không có tên",
        description: c.description || "Không có mô tả",
      }));

      setCategories(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải danh mục");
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
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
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
      alert(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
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
        // Thêm danh mục mới
        if (!payload.name) {
          alert("Vui lòng nhập tên danh mục!");
          setSubmitting(false);
          return;
        }
        await categoryApi.createCategory(payload);
        alert("✅ Thêm danh mục thành công!");
      }

      setIsModalOpen(false);
      fetchCategories(); // Refresh danh sách
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Lỗi khi lưu danh mục";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          Quản lý danh mục
        </h2>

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
          { key: "index", label: "STT" },
          { key: "id", label: "ID" },
          { key: "name", label: "Tên danh mục" },
          { key: "description", label: "Mô tả" },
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
