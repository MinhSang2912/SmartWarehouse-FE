import { useEffect, useState } from "react";
import CrudPage from "../../components/manager/CrudPage";
import { productApi } from "../../api/ProductApi";
import { categoryApi } from "../../api/CategoryApi";
import { supplierApi } from "../../api/SupplierApi";

export default function ProductManagement() {
  const [categoryOptions, setCategoryOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [supplierOptions, setSupplierOptions] = useState<
    { value: string; label: string }[]
  >([]);

  // Load Danh mục chỉ lấy isActive = true
  useEffect(() => {
    categoryApi
      .getCategories()
      .then((res) => {
        const data = res.data || res || [];
        const activeCats = data
          .filter((c: any) => c.isActive === true || c.isActive === 1)
          .map((c: any) => ({
            value: String(c.id),
            label: c.name || c.categoryName || "—",
          }));
        setCategoryOptions(activeCats);
      })
      .catch(console.error);
  }, []);

  // Load Nhà cung cấp chỉ lấy isActive = true
  useEffect(() => {
    supplierApi
      .getSuppliers()
      .then((res) => {
        const data = res.data || res || [];
        const activeSups = data
          .filter((s: any) => s.isActive === true || s.isActive === 1)
          .map((s: any) => ({
            value: String(s.id),
            label: s.name || s.supplierName || `Nhà cung cấp ${s.id}`,
          }));
        setSupplierOptions(activeSups);
      })
      .catch(console.error);
  }, []);

  return (
    <CrudPage
      title="Quản lý sản phẩm"
      subtitle="Thêm, sửa, xóa sản phẩm trong hệ thống"
      columns={[
        { key: "sku", label: "SKU" },
        { key: "name", label: "Tên sản phẩm" },
        { key: "price", label: "Giá" },
        { key: "unit", label: "Đơn vị" },
        { key: "isActive", label: "Trạng thái" },
      ]}
      fields={[
        { key: "sku", label: "SKU", type: "text", required: true },
        { key: "name", label: "Tên sản phẩm", type: "text", required: true },
        {
          key: "categoryId",
          label: "Danh mục",
          type: "select",
          required: true,
          options: categoryOptions,
        },
        {
          key: "supplierId",
          label: "Nhà cung cấp",
          type: "select",
          required: false,
          options: supplierOptions,
        },
        { key: "unit", label: "Đơn vị tính", type: "text", required: true },
        { key: "price", label: "Giá", type: "number", required: true },
        {
          key: "minThreshold",
          label: "Ngưỡng tồn tối thiểu",
          type: "number",
          required: false,
        },
        {
          key: "description",
          label: "Mô tả",
          type: "textarea",
          required: false,
        },
      ]}
      fetchFn={productApi.getProducts}
      mapRow={(p: any) => ({
        id: p.id,
        sku: p.sku || "",
        name: p.name || p.productName || "",
        price: p.price || 0,
        unit: p.unit || "",
        isActive: p.isActive,
        categoryName: p.categoryName || p.category?.name || "—",
        supplierName: p.supplierName || p.supplier?.name || "—",
        description: p.description || "",
        minThreshold: p.minThreshold || 0,

        // Quan trọng: Phải map đúng để form update tự chọn
        categoryId: String(p.categoryId || p.category?.id || ""),
        supplierId: String(p.supplierId || p.supplier?.id || ""),
      })}
      createFn={(data) => productApi.createProduct(data)}
      updateFn={(id, data) => productApi.updateProduct(id, data)}
      deleteFn={(id) => productApi.deleteProduct(id)}
      // ==================== SỬA Ở ĐÂY ====================
      buildPayload={(data) => ({
        sku: data.sku?.trim(),
        name: data.name?.trim(),
        categoryId: data.categoryId ? Number(data.categoryId) : null,
        supplierId: data.supplierId ? Number(data.supplierId) : null, // Đảm bảo gửi đúng
        unit: data.unit?.trim(),
        price: data.price ? Number(data.price) : 0,
        minThreshold: data.minThreshold ? Number(data.minThreshold) : null,
        description: data.description?.trim() || null,
      })}
      showDetailButton={true}
      detailTitle="Chi tiết sản phẩm"
      detailFields={[
        { key: "sku", label: "SKU" },
        { key: "name", label: "Tên sản phẩm" },
        { key: "categoryName", label: "Danh mục" },
        { key: "supplierName", label: "Nhà cung cấp" },
        { key: "price", label: "Giá" },
        { key: "unit", label: "Đơn vị" },
        { key: "minThreshold", label: "Ngưỡng tồn tối thiểu" },
        { key: "isActive", label: "Trạng thái", isStatus: true },
        { key: "description", label: "Mô tả", isLongText: true },
      ]}
      searchKeys={["sku", "name"]}
    />
  );
}
