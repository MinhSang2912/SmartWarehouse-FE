import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import { userApi } from "../api/UserApi";
import AdminModalForm from "../components/admin/ModalForm";

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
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
      const data = res.data || res;

      const mapped = data.map((u: any, index: number) => ({
        index: index + 1,
        id: u.id,
        name: u.username || "Không có",
        email: u.email || "Không có",
        phone: u.phone || "Không có",
        dateofBirth: u.dateOfBirth
          ? new Date(u.dateOfBirth).toLocaleDateString("vi-VN")
          : "Không có",
        role: u.role,
      }));
      setUsers(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải người dùng");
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

  const handleEdit = (row: any) => {
    setEditingUser(row);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      // Xây dựng payload đúng chuẩn gửi backend
      const payload = {
        username: data.username,
        password: data.password,
        fullName: data.fullName || null,
        email: data.email || null,
        phone: data.phone || null,
        dateOfBirth: data.DateOfBirth || null,
        roleId: data.roleId,
      };

      if (editingUser?.id) {
        await userApi.updateUser(editingUser.id, payload);
        alert("Cập nhật người dùng thành công!");
      } else {
        await userApi.createUser(payload);
        alert("Thêm người dùng thành công!");
      }

      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Lỗi khi lưu người dùng";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row: any) => {
    if (window.confirm(`Bạn có chắc muốn xóa người dùng "${row.name}"?`)) {
      try {
        await userApi.deleteUser(row.id);
        alert("Xóa người dùng thành công!");
        fetchUsers();
      } catch (err: any) {
        console.error(err);
        const msg = err.response?.data?.message || "Lỗi khi xóa người dùng";
        alert(msg);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Thêm người dùng
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "index", label: "STT" },
          { key: "id", label: "ID" },
          { key: "name", label: "Tên" },
          { key: "email", label: "Email" },
          { key: "dateofBirth", label: "Ngày sinh" },
          { key: "phone", label: "Số điện thoại" },
          { key: "role", label: "Vai trò" },
        ]}
        data={users}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}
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
              ? "Để trống nếu không đổi"
              : "Nhập mật khẩu bắt buộc",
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
            key: "DateOfBirth",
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
              { value: "2", label: "Quản lý" },
              { value: "3", label: "Người dùng" },
            ],
          },
        ]}
        initialData={editingUser || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
