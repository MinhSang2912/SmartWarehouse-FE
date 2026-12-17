import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import { categoryApi } from "../../api/CategoryApi";
import AdminModalForm from "../../components/admin/ModalForm";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await categoryApi.getCategories();
      const rawData = res.data || res || [];

      const mapped = rawData.map((c: any) => ({
        id: c.id,
        name: c.name || "—",
        description: c.description || "—",
        status: c.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
      }));

      setCategories(mapped);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách danh mục.");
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

  const canModify = (row: any) => row.status === "Đang hoạt động";

  const prepareCategoryDataForForm = (row: any) => {
    const sanitize = (val: any) => (val === "—" || val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: sanitize(row.name),
      description: sanitize(row.description),
    };
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa danh mục đã ngừng hoạt động.");
      return;
    }
    setEditingItem(prepareCategoryDataForForm(row));
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa danh mục đã ngừng hoạt động.");
      return;
    }

    if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${row.name}" không?`)) {
      return;
    }

    try {
      await categoryApi.deleteCategory(row.id);
      alert("Đã xóa danh mục thành công.");
      fetchCategories();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data || "Không thể xóa danh mục này.");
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
        await categoryApi.updateCategory(editingItem.id, payload);
        alert("Cập nhật danh mục thành công.");
      } else {
        await categoryApi.createCategory(payload);
        alert("Thêm danh mục mới thành công.");
      }

      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      console.error(err);
      alert(
        err.response?.data?.message ||
          err.response?.data ||
          "Không thể lưu danh mục.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên danh mục..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchCategories}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors shadow-sm"
          >
            <Plus size={15} />
            Thêm danh mục
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "Mã" },
          {
            key: "name",
            label: "Tên danh mục",
            render: (val: string) => (
              <span className="font-medium text-slate-900">{val}</span>
            ),
          },
          { key: "description", label: "Mô tả" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={filtered}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canEdit={canModify}
        canDelete={canModify}
        emptyText="Không có danh mục nào"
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
        submitLabel={submitting ? "Đang lưu..." : "Lưu danh mục"}
      />
    </div>
  );
}
