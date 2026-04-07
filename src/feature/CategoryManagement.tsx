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

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryApi.getCategories();
      const mapped = res.map((c: any) => ({
        id: c.id,
        name: c.name,
        description: c.description || "Không có mô tả",
      }));
      setCategories(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải danh mục");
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

  const handleSubmit = async (data: any) => {
    try {
      if (editingItem) {
        // await categoryApi.updateCategory(editingItem.id, data);
        console.log("Cập nhật danh mục:", data);
      } else {
        // await categoryApi.createCategory(data);
        console.log("Thêm danh mục:", data);
      }
      fetchCategories();
    } catch (err) {
      alert("Lỗi khi lưu danh mục");
    }
  };

  return (
    <div>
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
        ]}
        data={categories}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={(row) => console.log("Delete category", row)}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
        fields={[
          { key: "name", label: "Tên danh mục", type: "text", required: true },
          { key: "description", label: "Mô tả", type: "textarea" },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
