import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { userApi } from "../../api/UserApi";
import AdminModalForm from "../../components/admin/ModalForm";
import DataTable from "../../components/admin/DataTable";

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userApi.getUsers();
      const data = res.data || res || [];

      const mapped = data.map((u: any) => ({
        id: u.id,
        username: u.username || "—",
        fullName: u.fullName || "—",
        email: u.email || "—",
        phone: u.phone || "—",
        dateofBirth: u.dateOfBirth
          ? new Date(u.dateOfBirth).toLocaleDateString("vi-VN")
          : "—",
        roleName:
          u.roleName ||
          (u.roleId === 1
            ? "Quản trị viên"
            : u.roleId === 2
              ? "Quản lý kho"
              : "Nhân viên kho"),
        roleId: u.roleId,
        isActive: u.isActive ?? true,
        status: u.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
      }));

      setUsers(mapped);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách tài khoản.");
      console.error(err);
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

  const isAdmin = (user: any) => {
    return user.roleId === 1 || user.roleName === "Admin" || user.roleName === "Quản trị viên";
  };

  const canModify = (user: any) => {
    return user.isActive === true && !isAdmin(user);
  };

  const prepareUserDataForForm = (row: any) => {
    const sanitize = (val: any) => (val === "—" || val === "Không có" ? "" : val);

    const formatDate = (dateStr: string) => {
      if (!dateStr || dateStr === "—") return "";
      const parts = dateStr.split("/");
      if (parts.length !== 3) return "";
      const [day, month, year] = parts;
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    };

    return {
      ...row,
      username: sanitize(row.username),
      fullName: sanitize(row.fullName),
      email: sanitize(row.email),
      phone: sanitize(row.phone),
      dateofBirth: formatDate(row.dateofBirth),
      roleId:
        row.roleId === 2 || row.roleName === "Quản lý" || row.roleName === "Quản lý kho"
          ? "2"
          : row.roleId === 3 || row.roleName === "Nhân viên" || row.roleName === "Nhân viên kho"
            ? "3"
            : "",
    };
  };

  const handleEdit = (row: any) => {
    if (!canModify(row)) {
      alert("Không thể chỉnh sửa tài khoản Quản trị viên hoặc tài khoản đã ngừng hoạt động.");
      return;
    }

    const preparedData = prepareUserDataForForm(row);
    setEditingUser(preparedData);
    setIsModalOpen(true);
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
        alert("Cập nhật tài khoản thành công.");
      } else {
        await userApi.createUser(payload);
        alert("Tạo tài khoản mới thành công.");
      }

      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Không thể lưu thông tin tài khoản.";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row: any) => {
    if (!canModify(row)) {
      alert("Không thể xóa tài khoản Quản trị viên hoặc tài khoản đã ngừng hoạt động.");
      return;
    }

    if (window.confirm(`Bạn có chắc muốn ngừng kích hoạt tài khoản "${row.username}"?`)) {
      try {
        await userApi.deleteUser(row.id);
        alert("Đã xóa tài khoản thành công.");
        fetchUsers();
      } catch (err: any) {
        const msg = err.response?.data || "Không thể xóa tài khoản.";
        alert(msg);
      }
    }
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.username.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  const formatRoleLabel = (roleName: string) => {
    if (roleName === "Admin" || roleName === "Quản trị viên") {
      return (
        <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
          Quản trị viên
        </span>
      );
    }
    if (roleName === "Manager" || roleName === "Quản lý" || roleName === "Quản lý kho") {
      return (
        <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-violet-50 text-violet-700">
          Quản lý kho
        </span>
      );
    }
    return (
      <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
        Nhân viên kho
      </span>
    );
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên đăng nhập, họ tên, email..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchUsers}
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
            Thêm tài khoản
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "id", label: "Mã" },
          {
            key: "username",
            label: "Tên đăng nhập",
            render: (val: string) => (
              <span className="font-medium text-slate-900">{val}</span>
            ),
          },
          { key: "fullName", label: "Họ và tên" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Số điện thoại" },
          {
            key: "roleName",
            label: "Vai trò",
            render: (val: string) => formatRoleLabel(val),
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
        emptyText="Không tìm thấy tài khoản nào"
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Chỉnh sửa tài khoản" : "Thêm tài khoản mới"}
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
            options: [
              { value: "2", label: "Quản lý kho" },
              { value: "3", label: "Nhân viên kho" },
            ],
          },
        ]}
        initialData={editingUser || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu tài khoản"}
      />
    </div>
  );
}
