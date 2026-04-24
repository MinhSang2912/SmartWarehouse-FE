// src/components/admin/DataTable.tsx
interface DataTableProps {
  columns: any[];
  data: any[];
  loading?: boolean;
  error?: string | null;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
}

export default function DataTable({
  columns,
  data,
  loading = false,
  error = null,
  onEdit,
  onDelete,
}: DataTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-base">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center text-red-600">
        <p>Lỗi khi tải dữ liệu: {error}</p>
      </div>
    );
  }

  // Hàm kiểm tra cột có phải là ID không
  const isIdColumn = (key: string) =>
    key.toLowerCase() === "id" || key.toLowerCase() === "id";

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-full table-fixed">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => {
                const isId = isIdColumn(col.key);

                return (
                  <th
                    key={col.key}
                    className={`px-6 py-5 text-left font-semibold text-gray-700 text-base ${
                      isId ? "w-16 text-center" : ""
                    }`}
                  >
                    {col.label}
                  </th>
                );
              })}

              {(onEdit || onDelete) && (
                <th className="px-6 py-5 text-center font-semibold text-gray-700 text-base w-32">
                  Thao tác
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                  className="px-6 py-16 text-center text-gray-500 text-base"
                >
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={idx}
                  className="border-t hover:bg-gray-50 transition-colors"
                >
                  {columns.map((col) => {
                    const value = row[col.key];
                    const isId = isIdColumn(col.key);

                    // Xử lý cột Trạng thái
                    if (
                      col.key.toLowerCase() === "status" ||
                      col.key.toLowerCase() === "trạngthái"
                    ) {
                      const isActive =
                        value === "Hoạt động" ||
                        value === "Active" ||
                        value === true ||
                        String(value).toLowerCase() === "active";

                      return (
                        <td
                          key={col.key}
                          className={`px-6 py-5 ${isId ? "text-center" : ""}`}
                        >
                          <span
                            className={`inline-flex px-4 py-2 text-sm font-medium rounded-full ${
                              isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {value}
                          </span>
                        </td>
                      );
                    }

                    // Hỗ trợ render tùy chỉnh
                    if (col.render) {
                      return (
                        <td
                          key={col.key}
                          className={`px-6 py-5 text-base ${isId ? "text-center" : ""}`}
                        >
                          {col.render(value, row)}
                        </td>
                      );
                    }

                    // Các cột bình thường (bao gồm ID)
                    return (
                      <td
                        key={col.key}
                        className={`px-6 py-5 text-base text-gray-700 wrap-break-word ${
                          isId ? "text-center font-mono text-sm w-16" : ""
                        }`}
                      >
                        <div className={`${isId ? "" : "line-clamp-2"}`}>
                          {value !== null && value !== undefined ? value : "-"}
                        </div>
                      </td>
                    );
                  })}

                  {/* Cột Thao tác */}
                  {(onEdit || onDelete) && (
                    <td className="px-6 py-5 text-center whitespace-nowrap">
                      <div className="flex justify-center gap-5 text-base">
                        {onEdit && (
                          <button
                            onClick={() => onEdit(row)}
                            className="text-blue-600 hover:text-blue-700 font-medium transition"
                          >
                            Sửa
                          </button>
                        )}
                        {onDelete && (
                          <button
                            onClick={() => onDelete(row)}
                            className="text-red-600 hover:text-red-700 font-medium transition"
                          >
                            Xóa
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
