import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
  Inbox,
} from "lucide-react";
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
  searchPlaceholder?: string;
  addButtonLabel?: string;

  showDetailButton?: boolean;
  detailTitle?: string;
  detailFields?: Array<{
    key: string;
    label: string;
    isStatus?: boolean;
    isLongText?: boolean;
    isPrice?: boolean;
  }>;

  addTitle?: string;
  editTitle?: string;
}

export default function CrudPage({
  title,
  columns,
  fields,
  fetchFn,
  mapRow,
  createFn,
  updateFn,
  deleteFn,
  buildPayload,
  searchKeys = ["name"],
  searchPlaceholder = "Tìm kiếm...",
  addButtonLabel = "Thêm mới",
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
      const data = res.data || res || [];
      setRows(data.map(mapRow));
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải dữ liệu.");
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

  const canModify = (row: any): boolean => row?.isActive !== false;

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
    if (
      !window.confirm(`Bạn có chắc muốn xóa "${row.name || row.id}" không?`)
    ) {
      return;
    }

    try {
      await deleteFn(row.id);
      alert("Đã xóa thành công.");
      fetchData();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa mục này.");
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = buildPayload ? buildPayload(data) : data;
      if (editingRow?.id) {
        await updateFn(editingRow.id, payload);
        alert("Cập nhật thành công.");
      } else {
        await createFn(payload);
        alert("Thêm mới thành công.");
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data || "Không thể lưu dữ liệu.");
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

  const formatCell = (col: CrudColumn, row: any) => {
    const val = row[col.key];
    if (col.key === "isActive") {
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
            row.isActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              row.isActive ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {row.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
        </span>
      );
    }
    if (col.key === "price") {
      return (
        <span className="font-semibold text-slate-800">
          {Number(val || 0).toLocaleString("vi-VN")} ₫
        </span>
      );
    }
    if (col.key === "id") {
      return <span className="font-mono text-xs text-slate-400">{val}</span>;
    }
    if (col.key === "sku") {
      return (
        <span className="font-mono text-xs text-slate-600 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
          {val || "—"}
        </span>
      );
    }
    if (col.key === "name") {
      return <span className="font-medium text-slate-900">{val || "—"}</span>;
    }
    return val !== null && val !== undefined && val !== "" ? val : "—";
  };

  return (
    <div className="space-y-5">
      {/* Thanh công cụ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors shadow-sm"
          >
            <Plus size={15} />
            {addButtonLabel}
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bảng dữ liệu */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 whitespace-nowrap ${
                      col.key === "id" ? "w-16" : ""
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 w-28 whitespace-nowrap">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="text-center py-14 text-slate-400"
                  >
                    <div className="w-6 h-6 border-2 border-slate-200 border-t-violet-600 rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-sm">Đang tải dữ liệu...</span>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="text-center py-14 text-slate-400"
                  >
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không có dữ liệu phù hợp</p>
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr
                    key={row.id ?? idx}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-5 py-3.5 text-slate-700"
                      >
                        {formatCell(col, row)}
                      </td>
                    ))}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        {showDetailButton && (
                          <button
                            onClick={() => handleViewDetail(row)}
                            className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye size={15} />
                          </button>
                        )}

                        <button
                          onClick={() => handleEdit(row)}
                          disabled={!canModify(row)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(row)
                              ? "text-slate-400 hover:text-violet-600 hover:bg-violet-50"
                              : "text-slate-300 cursor-not-allowed opacity-40"
                          }`}
                          title={
                            canModify(row)
                              ? "Chỉnh sửa"
                              : "Không thể chỉnh sửa mục đã ngừng hoạt động"
                          }
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => handleDelete(row)}
                          disabled={!canModify(row)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(row)
                              ? "text-slate-400 hover:text-red-600 hover:bg-red-50"
                              : "text-slate-300 cursor-not-allowed opacity-40"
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
        submitLabel={submitting ? "Đang lưu..." : "Lưu thay đổi"}
        accentColor="violet"
      />

      {/* Modal Xem Chi Tiết */}
      {viewingRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          onClick={() => setViewingRow(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {detailTitle}
              </h3>
              <button
                onClick={() => setViewingRow(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
              {detailFields.map((field) => (
                <div
                  key={field.key}
                  className={`p-3.5 rounded-xl border border-slate-100 ${
                    field.isLongText ? "sm:col-span-2 bg-slate-50/70" : ""
                  }`}
                >
                  <span className="block text-xs text-slate-400 mb-1">
                    {field.label}
                  </span>
                  {field.isStatus ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full ${
                        viewingRow[field.key]
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          viewingRow[field.key]
                            ? "bg-emerald-500"
                            : "bg-slate-400"
                        }`}
                      />
                      {viewingRow[field.key]
                        ? "Đang hoạt động"
                        : "Ngừng hoạt động"}
                    </span>
                  ) : field.isPrice || field.key === "price" ? (
                    <p className="text-sm font-semibold text-slate-900">
                      {Number(viewingRow[field.key] || 0).toLocaleString(
                        "vi-VN",
                      )}{" "}
                      ₫
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-slate-800 whitespace-pre-wrap">
                      {viewingRow[field.key] || "—"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex justify-end">
              <button
                onClick={() => setViewingRow(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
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
