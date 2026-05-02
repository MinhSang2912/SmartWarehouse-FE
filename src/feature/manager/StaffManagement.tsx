import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  UserCheck,
  UserX,
} from "lucide-react";
import { userApi } from "../../api/UserApi";
import AdminModalForm from "../../components/admin/ModalForm";

const ROLE_OPTIONS = [
  { value: "2", label: "Quản lý" },
  { value: "3", label: "Nhân viên kho" },
];

export default function StaffManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userApi.getUsers();
      const data = res.data || res || [];

      // Map dữ liệu và LỌC BỎ ADMIN ngay từ đầu
      const mappedAndFiltered = data
        .map((u: any) => ({
          id: u.id,
          username: u.username || "—",
          fullName: u.fullName || "—",
          email: u.email || "—",
          phone: u.phone || "—",
          role:
            u.roleId === 2 ? "Quản lý" : u.roleId === 3 ? "Nhân viên kho" : "—",
          roleId: String(u.roleId || ""),
          isActive: u.isActive ?? true,
          status: u.isActive ? "Hoạt động" : "Không hoạt động",
          dateofBirth: u.dateofBirth
            ? new Date(u.dateofBirth).toLocaleDateString("vi-VN")
            : "—",
        }))
        // Lọc mạnh: loại bỏ tất cả user có roleId = 1 (Admin)
        .filter((u: any) => u.roleId !== "1" && u.roleId !== 1);

      setUsers(mappedAndFiltered);
    } catch (err: any) {
      setError("❌ " + (err.response?.data || "Lỗi tải nhân viên"));
      console.error("Lỗi fetchUsers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdd = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  // ==================== LOGIC CAN MODIFY (ĐÃ SỬA) ====================
  const canModify = (row: any): boolean => {
    return row?.isActive !== false; // Không cho phép khi isActive = false
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa nhân viên đã ngừng hoạt động.");
      return;
    }

    const formatDateForInput = (dateStr: string) => {
      if (!dateStr || dateStr === "—") return "";
      const parts = dateStr.split("/");
      if (parts.length !== 3) return "";
      const [d, m, y] = parts;
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    };

    setEditingUser({
      ...row,
      dateofBirth: formatDateForInput(row.dateofBirth),
      roleId: row.roleId,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa nhân viên đã ngừng hoạt động.");
      return;
    }

    if (!window.confirm(`Xóa nhân viên "${row.username}"?`)) return;

    try {
      await userApi.deleteUser(row.id);
      alert("✅ Xóa nhân viên thành công!");
      fetchUsers();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi xóa"));
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        username: data.username,
        password: data.password || undefined,
        fullName: data.fullName || null,
        email: data.email || null,
        phone: data.phone || null,
        dateOfBirth: data.dateofBirth || null,
        roleId: Number(data.roleId),
      };

      if (editingUser?.id) {
        await userApi.updateUser(editingUser.id, payload);
        alert("✅ Cập nhật nhân viên thành công!");
      } else {
        await userApi.createUser(payload);
        alert("✅ Thêm nhân viên thành công!");
      }

      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi lưu"));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      (u.fullName && u.fullName.toLowerCase().includes(search.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(search.toLowerCase())),
  );

  const activeCount = users.filter((u) => u.isActive).length;
  const inactiveCount = users.filter((u) => !u.isActive).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Quản lý nhân viên
          </h2>
          <p className="text-sm text-gray-400">
            Quản lý nhân viên và quản lý trong kho (không bao gồm Admin)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchUsers}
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
            <Plus size={14} /> Thêm nhân viên
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400 mb-1">Tổng người dùng</p>
          <p className="text-2xl font-bold text-violet-600">{users.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-1">
            <UserCheck size={13} className="text-green-500" />
            <p className="text-xs text-gray-400">Đang hoạt động</p>
          </div>
          <p className="text-2xl font-bold text-green-600">{activeCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-1">
            <UserX size={13} className="text-gray-400" />
            <p className="text-xs text-gray-400">Không hoạt động</p>
          </div>
          <p className="text-2xl font-bold text-gray-500">{inactiveCount}</p>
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
              placeholder="Tìm theo tên, email..."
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
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Nhân viên
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Email
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Điện thoại
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Ngày sinh
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Vai trò
                </th>
                <th className="text-left text-xs font-semibold text-gray-400 px-4 py-3">
                  Trạng thái
                </th>
                <th className="px-4 py-3 w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-sm text-gray-400"
                  >
                    Không có nhân viên nào
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-semibold shrink-0">
                          {u.username?.slice(0, 2).toUpperCase() || "NV"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {u.username}
                          </p>
                          {u.fullName !== "—" && (
                            <p className="text-xs text-gray-500">
                              {u.fullName}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {u.phone}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {u.dateofBirth}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          u.role === "Quản lý"
                            ? "bg-violet-50 text-violet-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          u.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {/* Button Edit */}
                        <button
                          onClick={() => handleEdit(u)}
                          disabled={!canModify(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(u)
                              ? "text-gray-400 hover:text-violet-600 hover:bg-violet-50"
                              : "text-gray-300 cursor-not-allowed opacity-50"
                          }`}
                          title={
                            canModify(u)
                              ? "Chỉnh sửa"
                              : "Không thể chỉnh sửa nhân viên đã ngừng hoạt động"
                          }
                        >
                          <Pencil size={13} />
                        </button>

                        {/* Button Delete */}
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={!canModify(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(u)
                              ? "text-gray-400 hover:text-red-500 hover:bg-red-50"
                              : "text-gray-300 cursor-not-allowed opacity-50"
                          }`}
                          title={
                            canModify(u)
                              ? "Xóa"
                              : "Không thể xóa nhân viên đã ngừng hoạt động"
                          }
                        >
                          <Trash2 size={13} />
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

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Chỉnh sửa nhân viên" : "Thêm nhân viên mới"}
        fields={[
          {
            key: "username",
            label: "Tên đăng nhập",
            type: "text",
            required: true,
          },
          {
            key: "password",
            label: "Mật khẩu",
            type: "text",
            required: !editingUser,
            placeholder: editingUser ? "Để trống nếu không đổi mật khẩu" : "",
          },
          {
            key: "fullName",
            label: "Họ và tên",
            type: "text",
            required: false,
          },
          { key: "email", label: "Email", type: "email", required: false },
          {
            key: "phone",
            label: "Số điện thoại",
            type: "text",
            required: false,
          },
          {
            key: "dateofBirth",
            label: "Ngày sinh",
            type: "date",
            required: false,
          },
          {
            key: "roleId",
            label: "Vai trò",
            type: "select",
            required: true,
            options: ROLE_OPTIONS,
          },
        ]}
        initialData={editingUser || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
