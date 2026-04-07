import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import AdminModalForm from "../components/admin/ModalForm";
import { productApi } from "../api/ProductApi";
import { categoryApi } from "../api/CategoryApi";
import { supplierApi } from "../api/SupplierApi";

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productApi.getProducts();
      const rawData = res.data || res;

      const mapped = rawData.map((p: any, index: number) => ({
        index: index + 1,
        id: p.id,
        sku: p.sku || "N/A",
        name: p.name || "Không có tên",
        describe: p.describe || "Không có mô tả",
        category: p.category || "Chưa phân loại",
        minThreshold: p.minThreshold || p.MinThreshold || p.MinThread || 0,
        unit: p.unit || "Cái",
        price: p.price || 0,
        supplier: p.supplier || p.supllier || "Không có",
      }));

      setProducts(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải sản phẩm");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getCategories();
      const rawData = res.data || res;
      setCategories(rawData);
    } catch (err) {
      console.error("Lỗi tải danh mục:", err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierApi.getSuppliers();
      const rawData = res.data || res;
      setSuppliers(rawData);
    } catch (err) {
      console.error("Lỗi tải nhà cung cấp:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
  }, []);

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (row: any) => {
    setEditingItem(row);
    setIsModalOpen(true);
  };

  const handleDelete = async (row: any) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${row.name}" không?`)) {
      return;
    }

    try {
      await productApi.deleteProduct(row.id);
      alert("Xóa thành công!");
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        sku: data.sku?.trim(),
        name: data.name?.trim(),
        describe: data.describe?.trim() || null,
        categoryId: data.categoryId,
        minThreshold: Number(data.minThreshold) || 0,
        unit: data.unit?.trim() || "Cái",
        price: Number(data.price) || 0,
        supplier: data.supplier?.trim() || null,
      };

      if (editingItem?.id) {
        await productApi.updateProduct(editingItem.id, payload);
        alert("Cập nhật sản phẩm thành công!");
      } else {
        if (!payload.name || !payload.sku) {
          alert("Vui lòng nhập tên sản phẩm và SKU!");
          setSubmitting(false);
          return;
        }
        await productApi.createProduct(payload);
        alert("Thêm sản phẩm thành công!");
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || "Lỗi khi lưu sản phẩm!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          Quản lý sản phẩm
        </h2>

        <div className="flex gap-3">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition disabled:opacity-50"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            + Thêm sản phẩm
          </button>
        </div>
      </div>

      <DataTable
        columns={[
          { key: "index", label: "STT" },
          { key: "id", label: "ID" },
          { key: "sku", label: "SKU" },
          { key: "name", label: "Tên sản phẩm" },
          { key: "describe", label: "Mô tả" },
          { key: "category", label: "Danh mục" },
          { key: "minThreshold", label: "Ngưỡng tối thiểu" },
          { key: "unit", label: "Đơn vị" },
          { key: "price", label: "Giá" },
          { key: "supplier", label: "Nhà cung cấp" },
        ]}
        data={products}
        loading={loading}
        error={error}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        fields={[
          { key: "sku", label: "SKU", type: "text", required: true },
          { key: "name", label: "Tên sản phẩm", type: "text", required: true },
          { key: "describe", label: "Mô tả", type: "textarea" },
          {
            key: "categoryId",
            label: "Danh mục",
            type: "select",
            options: categories.map((c) => ({ value: c.id, label: c.name })),
          },
          {
            key: "minThreshold",
            label: "Ngưỡng tối thiểu",
            type: "number",
            required: true,
          },
          { key: "unit", label: "Đơn vị", type: "text", required: true },
          { key: "price", label: "Giá", type: "number", required: true },
          {
            key: "supplier",
            label: "Nhà cung cấp",
            type: "select",
            options: suppliers.map((s) => ({ value: s.id, label: s.name })),
            required: true,
          },
        ]}
        initialData={editingItem || {}}
        onSubmit={handleSubmit}
        submitLabel={submitting ? "Đang lưu..." : "Lưu"}
      />
    </div>
  );
}
