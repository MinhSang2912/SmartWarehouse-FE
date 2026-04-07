import { useState, useEffect } from "react";
import DataTable from "../components/admin/DataTable";
import { productApi } from "../api/ProductApi";

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productApi.getProducts();

      const mapped = res.map((p: any, index: number) => ({
        index: index + 1,
        id: p.id,
        sku: p.sku,
        name: p.name,
        describe: p.describe,
        category: p.category,
        minThreshold: p.minThreshold || p.MinThreshold || p.MinThread,
        unit: p.unit,
        price: p.price,
        supplier: p.supplier || p.supllier,
      }));

      setProducts(mapped);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi tải sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleRefresh = () => {
    fetchProducts();
  };

  const handleAddProduct = () => {
    // TODO: Mở modal thêm sản phẩm sau
    alert("Chức năng thêm sản phẩm đang được phát triển!");
  };

  return (
    <div>
      {/* Header với nút Thêm và Làm mới */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition flex items-center gap-2 disabled:opacity-50"
          >
            ↻ Làm mới
          </button>

          <button
            onClick={handleAddProduct}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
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
        onEdit={(row) => console.log("Edit", row)}
        onDelete={(row) => console.log("Delete", row)}
      />
    </div>
  );
}
