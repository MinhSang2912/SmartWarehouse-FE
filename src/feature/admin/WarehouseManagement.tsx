import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { warehouseApi } from "../../api/WarehouseApi";

export default function WarehouseManagement() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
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
      const rawData = res.data || res || [];

      const mapped = rawData.map((w: any) => ({
        id: w.id,
        name: w.name || "—",
        address: w.address || "—",
        description: w.description || "—",
        maxStock: w.maxStock || 0,
        currentStock: w.currentStock || 0,
        status: w.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
      }));

      setWarehouses(mapped);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách kho hàng.");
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

  const canModify = (row: any) => row.status === "Đang hoạt động";

  const prepareWarehouseDataForForm = (row: any) => {
    const sanitize = (val: any) => (val === "—" || val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: sanitize(row.name),
      address: sanitize(row.address),
      description: sanitize(row.description),
      maxStock: row.maxStock || 0,
    };
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa kho hàng đã ngừng hoạt động.");
      return;
    }
    setEditingItem(prepareWarehouseDataForForm(row));
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa kho hàng đã ngừng hoạt động.");
      return;
    }
    if (!window.confirm(`Bạn có chắc muốn xóa kho hàng "${row.name}" không?`)) {
      return;
    }

    try {
      await warehouseApi.deleteWarehouse(row.id);
      alert("Đã xóa kho hàng thành công.");
      fetchWarehouses();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa kho hàng này.");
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
        alert("Cập nhật kho hàng thành công.");
      } else {
        await warehouseApi.createWarehouse(payload);
        alert("Thêm kho hàng mới thành công.");
      }

      setIsModalOpen(false);
      fetchWarehouses();
    } catch (err: any) {
      alert(err.response?.data || "Không thể lưu thông tin kho hàng.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = warehouses.filter((w) => {
    const q = search.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) || w.address.toLowerCase().includes(q)
    );
  });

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
            placeholder="Tìm theo tên kho, địa chỉ..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchWarehouses}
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
            Thêm kho hàng
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "Mã" },
          {
            key: "name",
            label: "Tên kho",
            render: (val: string) => (
              <span className="font-medium text-slate-900">{val}</span>
            ),
          },
          { key: "address", label: "Địa chỉ" },
          {
            key: "currentStock",
            label: "Đang lưu trữ",
            align: "right",
            render: (val: number) => (
              <span className="font-semibold text-slate-800">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          {
            key: "maxStock",
            label: "Sức chứa tối đa",
            align: "right",
            render: (val: number) => (
              <span className="text-slate-500">
                {Number(val || 0).toLocaleString("vi-VN")}
              </span>
            ),
          },
          { key: "status", label: "Trạng thái" },
        ]}
        data={filtered}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canEdit={canModify}
        canDelete={canModify}
        emptyText="Không có kho hàng nào"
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
            label: "Sức chứa tối đa (sản phẩm)",
            type: "number",
            required: true,
          },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu kho hàng"}
      />
    </div>
  );
}
