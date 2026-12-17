import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  UserCheck,
  UserX,
  Users,
  Inbox,
} from "lucide-react";
import { userApi } from "../../api/UserApi";
import AdminModalForm from "../../components/admin/ModalForm";

const ROLE_OPTIONS = [
  { value: "2", label: "Quản lý kho" },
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

      const mappedAndFiltered = data
        .map((u: any) => ({
          id: u.id,
          username: u.username || "—",
          fullName: u.fullName || "—",
          email: u.email || "—",
          phone: u.phone || "—",
          role:
            u.roleId === 2
              ? "Quản lý kho"
              : u.roleId === 3
                ? "Nhân viên kho"
                : "—",
          roleId: String(u.roleId || ""),
          isActive: u.isActive ?? true,
          status: u.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
          dateofBirth: u.dateofBirth || u.dateOfBirth
            ? new Date(u.dateofBirth || u.dateOfBirth).toLocaleDateString(
                "vi-VN",
              )
            : "—",
        }))
        .filter((u: any) => u.roleId !== "1" && u.roleId !== 1);

      setUsers(mappedAndFiltered);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách nhân sự.");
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

  const canModify = (row: any): boolean => row?.isActive !== false;

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa nhân sự đã ngừng hoạt động.");
      return;
    }

    const formatDateForInput = (dateStr: string) => {
      if (!dateStr || dateStr === "—") return "";
      const parts = dateStr.split("/");
      if (parts.length !== 3) return "";
      const [d, m, y] = parts;
      return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    };

    const sanitize = (v: any) => (v === "—" ? "" : v);

    setEditingUser({
      ...row,
      fullName: sanitize(row.fullName),
      email: sanitize(row.email),
      phone: sanitize(row.phone),
      dateofBirth: formatDateForInput(row.dateofBirth),
      roleId: row.roleId,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa nhân sự đã ngừng hoạt động.");
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc muốn ngừng kích hoạt tài khoản "${row.username}" không?`,
      )
    ) {
      return;
    }

    try {
      await userApi.deleteUser(row.id);
      alert("Đã xóa nhân sự thành công.");
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa nhân sự.");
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
        alert("Cập nhật nhân sự thành công.");
      } else {
        await userApi.createUser(payload);
        alert("Thêm nhân sự mới thành công.");
      }

      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data || "Không thể lưu thông tin nhân sự.");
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
      {/* 3 Thẻ tóm tắt */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Tổng nhân sự</p>
            <div className="w-8 h-8 bg-violet-50 rounded-lg flex items-center justify-center">
              <Users size={16} className="text-violet-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{users.length}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">Đang hoạt động</p>
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <UserCheck size={16} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{activeCount}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-500">
              Ngừng hoạt động
            </p>
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <UserX size={16} className="text-slate-500" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-500">{inactiveCount}</p>
        </div>
      </div>

      {/* Thanh công cụ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Tìm theo tên đăng nhập, họ tên, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors shadow-sm"
          >
            <Plus size={15} />
            Thêm nhân sự
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Bảng nhân sự */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Nhân sự
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Email
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Số điện thoại
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Ngày sinh
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Vai trò
                </th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">
                  Trạng thái
                </th>
                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 w-24">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-14 text-sm text-slate-400"
                  >
                    Đang tải danh sách nhân sự...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-14 text-slate-400"
                  >
                    <Inbox size={26} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-sm">Không có nhân sự nào</p>
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center text-violet-700 text-xs font-semibold shrink-0">
                          {u.username?.slice(0, 2).toUpperCase() || "NV"}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {u.username}
                          </p>
                          {u.fullName !== "—" && (
                            <p className="text-xs text-slate-400">
                              {u.fullName}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {u.email}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {u.phone}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {u.dateofBirth}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          u.role === "Quản lý kho"
                            ? "bg-violet-50 text-violet-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            u.isActive ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleEdit(u)}
                          disabled={!canModify(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(u)
                              ? "text-slate-400 hover:text-violet-600 hover:bg-violet-50"
                              : "text-slate-300 cursor-not-allowed opacity-40"
                          }`}
                          title={
                            canModify(u)
                              ? "Chỉnh sửa"
                              : "Không thể chỉnh sửa nhân sự đã ngừng hoạt động"
                          }
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => handleDelete(u)}
                          disabled={!canModify(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            canModify(u)
                              ? "text-slate-400 hover:text-red-600 hover:bg-red-50"
                              : "text-slate-300 cursor-not-allowed opacity-40"
                          }`}
                          title={
                            canModify(u)
                              ? "Xóa"
                              : "Không thể xóa nhân sự đã ngừng hoạt động"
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

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Chỉnh sửa nhân sự" : "Thêm nhân sự mới"}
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
            placeholder: editingUser
              ? "Để trống nếu không thay đổi mật khẩu"
              : "Nhập mật khẩu",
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
        submitLabel={submitting ? "Đang lưu..." : "Lưu nhân sự"}
        accentColor="violet"
      />
    </div>
  );
}
