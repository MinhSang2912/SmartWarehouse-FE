import { Pencil, Trash2, AlertCircle, Inbox } from "lucide-react";

interface Column {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  render?: (value: any, row: any) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
  error?: string | null;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  canEdit?: (row: any) => boolean;
  canDelete?: (row: any) => boolean;
  emptyText?: string;
}

export default function DataTable({
  columns,
  data,
  loading = false,
  error = null,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
  emptyText = "Chưa có dữ liệu hiển thị",
}: DataTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center">
        <div className="w-7 h-7 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 flex items-center justify-center gap-2.5 text-red-600 text-sm">
        <AlertCircle size={18} className="shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const isIdColumn = (key: string) => key.toLowerCase() === "id";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80">
              {columns.map((col) => {
                const isId = isIdColumn(col.key);
                const alignClass =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center" || isId
                      ? "text-center"
                      : "text-left";
                return (
                  <th
                    key={col.key}
                    className={`px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap ${alignClass} ${
                      isId ? "w-16" : ""
                    }`}
                  >
                    {col.label}
                  </th>
                );
              })}

              {(onEdit || onDelete) && (
                <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-28 whitespace-nowrap">
                  Thao tác
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                  className="px-5 py-14 text-center text-slate-400"
                >
                  <Inbox size={28} className="mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">{emptyText}</p>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={row.id ?? idx}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  {columns.map((col) => {
                    const value = row[col.key];
                    const isId = isIdColumn(col.key);
                    const alignClass =
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center" || isId
                          ? "text-center"
                          : "text-left";

                    if (
                      col.key.toLowerCase() === "status" ||
                      col.key.toLowerCase() === "trạngthái"
                    ) {
                      const isActive =
                        value === "Đang hoạt động" ||
                        value === "Hoạt động" ||
                        value === "Active" ||
                        value === true ||
                        String(value).toLowerCase() === "active";

                      return (
                        <td
                          key={col.key}
                          className={`px-5 py-3.5 whitespace-nowrap ${alignClass}`}
                        >
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-slate-400"
                              }`}
                            />
                            {isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
                          </span>
                        </td>
                      );
                    }

                    if (col.render) {
                      return (
                        <td
                          key={col.key}
                          className={`px-5 py-3.5 text-slate-700 ${alignClass}`}
                        >
                          {col.render(value, row)}
                        </td>
                      );
                    }

                    const displayValue =
                      value === null ||
                      value === undefined ||
                      value === "" ||
                      value === "Không có"
                        ? "—"
                        : value;

                    return (
                      <td
                        key={col.key}
                        className={`px-5 py-3.5 text-slate-700 ${alignClass} ${
                          isId ? "font-mono text-xs text-slate-400" : ""
                        }`}
                      >
                        <div className={isId ? "" : "line-clamp-2 max-w-xs"}>
                          {displayValue}
                        </div>
                      </td>
                    );
                  })}

                  {(onEdit || onDelete) && (
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(row)}
                            disabled={canEdit ? !canEdit(row) : false}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
                            title="Chỉnh sửa"
                          >
                            <Pencil size={15} />
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(row)}
                            disabled={canDelete ? !canDelete(row) : false}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
                            title="Xóa"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
