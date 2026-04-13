// ProductManagement.tsx
import { useState, useEffect } from "react";
import ProductDetailModal from "../../components/admin/ProductDetailModal"; // ← Modal xem chi tiết
import AdminModalForm from "../../components/admin/ModalForm";
import { productApi } from "../../api/ProductApi";
import { categoryApi } from "../../api/CategoryApi";
import { supplierApi } from "../../api/SupplierApi";

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal xem chi tiết
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  // Modal thêm / sửa (giữ nguyên từ code cũ)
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
        sku: p.sku || "Không có",
        name: p.name || "Không có",
        description: p.description || "Không có",
        category: p.category || "Không có",
        minThreshold: p.minThreshold || 0,
        unit: p.unit || "Cái",
        price: p.price || 0,
        supplier: p.supplier || p.supllier || "Không có",
        status: p.isActive ? "Hoạt động" : "Không hoạt động",
        isActive: p.isActive,
      }));

      setProducts(mapped);
    } catch (err: any) {
      setError("❌ " + (err.response?.data?.message || "Lỗi tải sản phẩm"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getCategories();
      setCategories(res.data || res);
    } catch (err) {
      console.error("❌ Lỗi tải danh mục:", err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierApi.getSuppliers();
      setSuppliers(res.data || res);
    } catch (err) {
      console.error("❌ Lỗi tải nhà cung cấp:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
  }, []);

  // ==================== XỬ LÝ CARD ====================
  const handleCardClick = (product: any) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const canModify = (row: any) => {
    return row.status === "Hoạt động";
  };

  const handleEditFromCard = (e: React.MouseEvent, product: any) => {
    e.stopPropagation(); // Ngăn không mở modal chi tiết
    if (!canModify(product)) {
      alert("❌ Bạn không thể chỉnh sửa sản phẩm này!");
      return;
    }

    const prepared = prepareProductDataForForm(product);
    setEditingItem(prepared);
    setIsModalOpen(true);
  };

  const handleDeleteFromCard = async (e: React.MouseEvent, product: any) => {
    e.stopPropagation(); // Ngăn không mở modal chi tiết
    if (!canModify(product)) {
      alert("❌ Bạn không thể xóa sản phẩm này!");
      return;
    }
    if (
      !window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}" không?`)
    ) {
      return;
    }

    try {
      await productApi.deleteProduct(product.id);
      alert("✅ Xóa thành công!");
      fetchProducts();
    } catch (err: any) {
      alert("❌ " + (err.response?.data?.message || "Xóa thất bại!"));
    }
  };

  const prepareProductDataForForm = (row: any) => {
    const sanitized = (val: any) => (val === "Không có" ? "" : val);
    return {
      id: row.id,
      sku: sanitized(row.sku),
      name: sanitized(row.name),
      description: sanitized(row.description),
      categoryId: categories.find((c) => c.name === row.category)?.id || null,
      minThreshold: row.minThreshold || 0,
      unit: sanitized(row.unit) || "Cái",
      price: row.price || 0,
      supplierId: suppliers.find((s) => s.name === row.supplier)?.id || null,
    };
  };

  const handleAdd = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const payload = {
        sku: data.sku?.trim(),
        name: data.name?.trim(),
        description: data.description?.trim() || null,
        categoryId: Number(data.categoryId),
        minThreshold: Number(data.minThreshold) || 0,
        unit: data.unit?.trim() || "Cái",
        price: Number(data.price) || 0,
        supplierId: Number(data.supplierId),
      };

      if (editingItem?.id) {
        await productApi.updateProduct(editingItem.id, payload);
        alert("✅ Cập nhật sản phẩm thành công!");
      } else {
        await productApi.createProduct(payload);
        alert("✅ Thêm sản phẩm thành công!");
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert("❌ " + (err.response?.data || "Lỗi khi lưu sản phẩm!"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header Buttons */}
      <div className="flex justify-between items-center mb-6">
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

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">
          Đang tải sản phẩm...
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-12">{error}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Chưa có sản phẩm nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => handleCardClick(product)}
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl hover:border-blue-500 transition-all duration-300 cursor-pointer group flex flex-col"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <div className="text-3xl font-bold text-gray-300 group-hover:text-blue-500 transition-colors">
                  #{product.index}
                </div>
                <div
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    product.status === "Hoạt động"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {product.status}
                </div>
              </div>

              {/* Tên sản phẩm */}
              <h3 className="font-semibold text-lg leading-tight mb-3 line-clamp-2 min-h-[3.2rem] group-hover:text-blue-600 transition-colors">
                {product.name}
              </h3>

              {/* SKU */}
              <div className="text-sm text-gray-500 mb-6">
                SKU:{" "}
                <span className="font-medium text-gray-800">{product.sku}</span>
              </div>

              {/* Nút Sửa & Xóa */}
              <div className="mt-auto flex gap-3 pt-4 border-t border-gray-100">
                <button
                  onClick={(e) => handleEditFromCard(e, product)}
                  className="flex-1 py-2.5 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl transition font-medium"
                >
                  Sửa
                </button>
                <button
                  onClick={(e) => handleDeleteFromCard(e, product)}
                  className="flex-1 py-2.5 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded-xl transition font-medium"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Xem Chi Tiết (Full thông tin) */}
      <ProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        product={selectedProduct}
      />

      {/* Modal Thêm / Chỉnh Sửa (AdminModalForm cũ) */}
      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        fields={[
          { key: "sku", label: "SKU", type: "text", required: true },
          { key: "name", label: "Tên sản phẩm", type: "text", required: true },
          { key: "description", label: "Mô tả", type: "textarea" },
          {
            key: "categoryId",
            label: "Danh mục",
            type: "select",
            options: categories
              .filter((c) => c.isActive)
              .map((c) => ({ value: c.id, label: c.name })),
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
            key: "supplierId",
            label: "Nhà cung cấp",
            type: "select",
            options: suppliers
              .filter((s) => s.isActive)
              .map((s) => ({ value: s.id, label: s.name })),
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
