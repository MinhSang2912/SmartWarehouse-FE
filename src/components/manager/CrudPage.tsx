import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, RefreshCw, Eye } from "lucide-react";
import AdminModalForm from "../../components/admin/ModalForm";

export interface CrudField {
  key: string;
  label: string;
  type: "text" | "email" | "number" | "date" | "select" | "textarea";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface CrudColumn {
  key: string;
  label: string;
}

interface CrudPageProps {
  title: string;
  subtitle?: string;
  columns: CrudColumn[];
  fields: CrudField[];
  fetchFn: () => Promise<any>;
  mapRow: (item: any) => any;
  createFn: (data: any) => Promise<any>;
  updateFn: (id: any, data: any) => Promise<any>;
  deleteFn: (id: any) => Promise<any>;
  buildPayload?: (data: any) => any;
  searchKeys?: string[];

  // Hỗ trợ xem chi tiết
  showDetailButton?: boolean;
  detailTitle?: string;
  detailFields?: Array<{
    key: string;
    label: string;
    isStatus?: boolean;
    isLongText?: boolean;
  }>;

  // Title động cho modal
  addTitle?: string;
  editTitle?: string;
}

export default function CrudPage({
  title,
  subtitle,
  columns,
  fields,
  fetchFn,
  mapRow,
  createFn,
  updateFn,
  deleteFn,
  buildPayload,
  searchKeys = ["name"],
  showDetailButton = false,
  detailTitle = "Chi tiết",
  detailFields = [],
  addTitle,
  editTitle,
}: CrudPageProps) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewingRow, setViewingRow] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      const data = res.data || res;
      setRows(data.map(mapRow));
    } catch (err: any) {
      setError("❌ " + (err.response?.data || "Lỗi tải dữ liệu"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = () => {
    setEditingRow(null);
    setIsModalOpen(true);
  };

  // ==================== LOGIC CAN MODIFY (ĐÃ SỬA) ====================
  const canModify = (row: any): boolean => {
    return row?.isActive !== false; // Cho phép khi isActive = true hoặc không tồn tại trường này
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa mục đã ngừng hoạt động.");
      return;
    }
    setEditingRow(row);
    setIsModalOpen(true);
  };

  const handleViewDetail = (row: any) => {
    setViewingRow(row);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa mục đã ngừng hoạt động.");
      return;
    }
    if (!window.confirm(`Xóa ${row.name || row.id}?`)) return;

    try {
      await deleteFn(row.id);
      alert("✅ Xóa thành công!");
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi xóa"));
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = buildPayload ? buildPayload(data) : data;
      if (editingRow?.id) {
        await updateFn(editingRow.id, payload);
        alert("✅ Cập nhật thành công!");
      } else {
        await createFn(payload);
        alert("✅ Thêm mới thành công!");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi lưu"));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = rows.filter((row) =>
    searchKeys.some((key) =>
      String(row[key] ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          {subtitle && <p className="text-sm text-gray-400">{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />{" "}
            Làm mới
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Plus size={14} /> Thêm mới
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-50">
          <div className="relative max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="text-left text-xs font-semibold text-gray-400 px-4 py-3"
                  >
                    {col.label}
                  </th>
                ))}
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3 w-28">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="text-center py-10 text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="text-center py-10 text-gray-400"
                  >
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr
                    key={row.id ?? idx}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 text-gray-700">
                        {col.key === "isActive" ? (
                          <span
                            className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                              row.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {row.isActive ? "Hoạt động" : "Ngừng hoạt động"}
                          </span>
                        ) : (
                          (row[col.key] ?? "—")
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {showDetailButton && (
                          <button
                            onClick={() => handleViewDetail(row)}
                            className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                        )}

                        {/* Button Edit */}
                        <button
                          onClick={() => handleEdit(row)}
                          disabled={!canModify(row)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(row)
                              ? "text-gray-400 hover:text-violet-600 hover:bg-violet-50"
                              : "text-gray-300 cursor-not-allowed opacity-50"
                          }`}
                          title={
                            canModify(row)
                              ? "Chỉnh sửa"
                              : "Không thể chỉnh sửa mục đã ngừng hoạt động"
                          }
                        >
                          <Pencil size={15} />
                        </button>

                        {/* Button Delete */}
                        <button
                          onClick={() => handleDelete(row)}
                          disabled={!canModify(row)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(row)
                              ? "text-gray-400 hover:text-red-600 hover:bg-red-50"
                              : "text-gray-300 cursor-not-allowed opacity-50"
                          }`}
                          title={
                            canModify(row)
                              ? "Xóa"
                              : "Không thể xóa mục đã ngừng hoạt động"
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm / Sửa */}
      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingRow
            ? editTitle || `Chỉnh sửa ${title.toLowerCase()}`
            : addTitle || `Thêm ${title.toLowerCase()}`
        }
        fields={fields}
        initialData={editingRow || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />

      {/* Modal Xem Chi Tiết */}
      {viewingRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setViewingRow(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-8 py-5 border-b bg-gray-50 flex items-center justify-between">
              <h3 className="text-xl font-semibold">{detailTitle}</h3>
              <button
                onClick={() => setViewingRow(null)}
                className="text-3xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="p-8 space-y-6">
              {detailFields.map((field) => (
                <div key={field.key} className="flex flex-col">
                  <span className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                    {field.label}
                  </span>
                  {field.isStatus ? (
                    <span
                      className={`inline-block w-fit px-4 py-1.5 text-sm font-medium rounded-full ${
                        viewingRow[field.key]
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {viewingRow[field.key] ? "Hoạt động" : "Ngừng hoạt động"}
                    </span>
                  ) : field.isLongText ? (
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {viewingRow[field.key] || "—"}
                    </p>
                  ) : (
                    <p className="text-lg font-medium text-gray-800">
                      {viewingRow[field.key] || "—"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="px-8 py-5 border-t bg-gray-50 flex justify-end">
              <button
                onClick={() => setViewingRow(null)}
                className="px-6 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
