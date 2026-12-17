import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import DataTable from "../../components/admin/DataTable";
import AdminModalForm from "../../components/admin/ModalForm";
import { supplierApi } from "../../api/SupplierApi";

export default function SupplierManagement() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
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
      const rawData = res.data || res || [];

      const mapped = rawData.map((s: any) => ({
        id: s.id,
        name: s.name || "—",
        contactPerson: s.contactPerson || "—",
        email: s.email || "—",
        phone: s.phone || "—",
        address: s.address || "—",
        status: s.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
      }));

      setSuppliers(mapped);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách nhà cung cấp.");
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

  const canModify = (row: any) => row.status === "Đang hoạt động";

  const prepareSupplierDataForForm = (row: any) => {
    const sanitize = (val: any) => (val === "—" || val === "Không có" ? "" : val);
    return {
      id: row.id,
      name: sanitize(row.name),
      contactPerson: sanitize(row.contactPerson),
      email: sanitize(row.email),
      phone: sanitize(row.phone),
      address: sanitize(row.address),
    };
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa nhà cung cấp đã ngừng hoạt động.");
      return;
    }
    setEditingItem(prepareSupplierDataForForm(row));
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa nhà cung cấp đã ngừng hoạt động.");
      return;
    }

    if (
      !window.confirm(`Bạn có chắc muốn xóa nhà cung cấp "${row.name}" không?`)
    ) {
      return;
    }

    try {
      await supplierApi.deleteSupplier(row.id);
      alert("Đã xóa nhà cung cấp thành công.");
      fetchSuppliers();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa nhà cung cấp này.");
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
        alert("Cập nhật nhà cung cấp thành công.");
      } else {
        await supplierApi.createSupplier(payload);
        alert("Thêm nhà cung cấp mới thành công.");
      }

      setIsModalOpen(false);
      fetchSuppliers();
    } catch (err: any) {
      alert(err.response?.data || "Không thể lưu thông tin nhà cung cấp.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = suppliers.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q)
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
            placeholder="Tìm theo tên nhà cung cấp, người liên hệ..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSuppliers}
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
            Thêm nhà cung cấp
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "Mã" },
          {
            key: "name",
            label: "Tên nhà cung cấp",
            render: (val: string) => (
              <span className="font-medium text-slate-900">{val}</span>
            ),
          },
          { key: "contactPerson", label: "Người liên hệ" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Số điện thoại" },
          { key: "address", label: "Địa chỉ" },
          { key: "status", label: "Trạng thái" },
        ]}
        data={filtered}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canEdit={canModify}
        canDelete={canModify}
        emptyText="Không có nhà cung cấp nào"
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
          { key: "phone", label: "Số điện thoại", type: "text" },
          { key: "address", label: "Địa chỉ", type: "textarea" },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu nhà cung cấp"}
      />
    </div>
  );
}
