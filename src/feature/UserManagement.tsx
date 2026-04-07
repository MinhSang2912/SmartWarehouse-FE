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

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userApi.getUsers();
      const mapped = res.map((u: any, index: number) => ({
        id: index + 1,
        name: u.username,
        email: u.email || "Không có",
        phone: u.phone || "Không có",
        role: u.role,
      }));
      setUsers(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải người dùng");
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
    try {
      if (editingUser) {
        // Cập nhật người dùng
        console.log("Cập nhật người dùng:", data);
        // await userApi.updateUser(editingUser.id, data);
      } else {
        // Thêm người dùng mới
        console.log("Thêm người dùng:", data);
        // await userApi.createUser(data);
      }
      fetchUsers(); // Refresh danh sách sau khi lưu
    } catch (err) {
      alert("Có lỗi khi lưu người dùng");
    }
  };
  return (
    <div>
      {/* Header với nút Thêm và Làm mới */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50 flex items-center gap-2"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
          >
            + Thêm người dùng
          </button>
        </div>
      </div>
      <DataTable
        columns={[
          { key: "id", label: "ID" },
          { key: "name", label: "Tên" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Số điện thoại" },
          { key: "role", label: "Vai trò" },
        ]}
        data={users}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={(row) => console.log("Delete", row)}
      />
      <AdminModalForm
        title={editingUser ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
        fields={[
          { key: "name", label: "Tên", type: "text" },
          { key: "email", label: "Email", type: "email" },
          { key: "phone", label: "Số điện thoại", type: "text" },
          {
            key: "role",
            label: "Vai trò",
            type: "text",
          },
        ]}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingUser}
      />
    </div>
  );
}
