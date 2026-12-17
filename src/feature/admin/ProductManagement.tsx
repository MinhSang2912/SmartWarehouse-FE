import { useState, useEffect } from "react";
import { Plus, RefreshCw, Search, Pencil, Trash2, Eye, Package } from "lucide-react";
import ProductDetailModal from "../../components/admin/ProductDetailModal";
import AdminModalForm from "../../components/admin/ModalForm";
import { productApi } from "../../api/ProductApi";
import { categoryApi } from "../../api/CategoryApi";
import { supplierApi } from "../../api/SupplierApi";

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productApi.getProducts();
      const rawData = res.data || res || [];

      const mapped = rawData.map((p: any, index: number) => ({
        index: index + 1,
        id: p.id,
        sku: p.sku || "—",
        name: p.name || "—",
        description: p.description || "",
        category: p.categoryName || "—",
        minThreshold: p.minThreshold || 0,
        unit: p.unit || "Cái",
        price: p.price || 0,
        supplier: p.supplierName || "—",
        status: p.isActive ? "Đang hoạt động" : "Ngừng hoạt động",
        isActive: p.isActive,
      }));

      setProducts(mapped);
    } catch (err: any) {
      setError(err.response?.data || "Không thể tải danh sách sản phẩm.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getCategories();
      setCategories(res.data || res || []);
    } catch (err) {
      console.error("Lỗi tải danh mục:", err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierApi.getSuppliers();
      setSuppliers(res.data || res || []);
    } catch (err) {
      console.error("Lỗi tải nhà cung cấp:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
  }, []);

  const handleCardClick = (product: any) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const canModify = (row: any) => row.status === "Đang hoạt động";

  const prepareProductDataForForm = (row: any) => {
    const sanitize = (val: any) => (val === "—" || val === "Không có" ? "" : val);
    return {
      id: row.id,
      sku: sanitize(row.sku),
      name: sanitize(row.name),
      description: sanitize(row.description),
      categoryId: categories.find((c) => c.name === row.category)?.id || "",
      minThreshold: row.minThreshold || 0,
      unit: sanitize(row.unit) || "Cái",
      price: row.price || 0,
      supplierId: suppliers.find((s) => s.name === row.supplier)?.id || "",
    };
  };

  const handleEditFromCard = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    if (!canModify(product)) {
      alert("Không thể chỉnh sửa sản phẩm đã ngừng hoạt động.");
      return;
    }

    setEditingItem(prepareProductDataForForm(product));
    setIsModalOpen(true);
  };

  const handleDeleteFromCard = async (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    if (!canModify(product)) {
      alert("Không thể xóa sản phẩm đã ngừng hoạt động.");
      return;
    }
    if (
      !window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}" không?`)
    ) {
      return;
    }

    try {
      await productApi.deleteProduct(product.id);
      alert("Đã xóa sản phẩm thành công.");
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data || "Không thể xóa sản phẩm này.");
    }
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
        alert("Cập nhật sản phẩm thành công.");
      } else {
        await productApi.createProduct(payload);
        alert("Thêm sản phẩm mới thành công.");
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data || "Không thể lưu thông tin sản phẩm.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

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
            placeholder="Tìm theo tên sản phẩm, mã SKU, danh mục..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchProducts}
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
            Thêm sản phẩm
          </button>
        </div>
      </div>

      {/* Danh sách sản phẩm dạng thẻ gọn gàng */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center">
          <div className="w-7 h-7 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Đang tải sản phẩm...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-red-600 text-sm">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-14 text-center text-slate-400">
          <Package size={28} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm">Không tìm thấy sản phẩm nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => {
            const active = canModify(product);
            return (
              <div
                key={product.id}
                onClick={() => handleCardClick(product)}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md truncate">
                    {product.sku}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        active ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {active ? "Đang hoạt động" : "Ngừng hoạt động"}
                  </span>
                </div>

                <h3 className="font-semibold text-sm text-slate-900 leading-snug mb-1 line-clamp-2 min-h-10 group-hover:text-blue-600 transition-colors">
                  {product.name}
                </h3>

                <p className="text-xs text-slate-400 mb-4 truncate">
                  {product.category}
                </p>

                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-base font-bold text-slate-900">
                    {Number(product.price || 0).toLocaleString("vi-VN")} ₫
                  </span>
                  <span className="text-xs text-slate-400">
                    ĐVT: {product.unit}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 group-hover:text-blue-600 transition-colors">
                    <Eye size={13} />
                    Xem chi tiết
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleEditFromCard(e, product)}
                      disabled={!active}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                      title="Chỉnh sửa"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={(e) => handleDeleteFromCard(e, product)}
                      disabled={!active}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                      title="Xóa"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        product={selectedProduct}
      />

      <AdminModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        fields={[
          { key: "sku", label: "Mã SKU", type: "text", required: true },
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
            label: "Ngưỡng tồn tối thiểu",
            type: "number",
            required: true,
          },
          { key: "unit", label: "Đơn vị tính", type: "text", required: true },
          { key: "price", label: "Đơn giá (₫)", type: "number", required: true },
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
        submitLabel={submitting ? "Đang lưu..." : "Lưu sản phẩm"}
      />
    </div>
  );
}
