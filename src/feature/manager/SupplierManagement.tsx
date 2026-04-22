import CrudPage from "../../components/manager/CrudPage";
import { supplierApi } from "../../api/SupplierApi";

export default function SupplierManagement() {
  return (
    <CrudPage
      title="Quản lý nhà cung cấp"
      subtitle="Thêm, sửa, xóa thông tin nhà cung cấp"
      // ==================== BẢNG CHÍNH ====================
      columns={[
        { key: "id", label: "ID" },
        { key: "name", label: "Tên nhà cung cấp" },
        { key: "contactPerson", label: "Người liên lạc" },
        { key: "isActive", label: "Trạng thái" },
      ]}
      // ==================== FORM THÊM / SỬA ====================
      fields={[
        {
          key: "name",
          label: "Tên nhà cung cấp",
          type: "text",
          required: true,
        },
        {
          key: "contactPerson",
          label: "Người liên lạc",
          type: "text",
          required: false,
        },
        { key: "email", label: "Email", type: "email", required: false },
        { key: "phone", label: "Số điện thoại", type: "text", required: false },
        { key: "address", label: "Địa chỉ", type: "text", required: false },
      ]}
      fetchFn={supplierApi.getSuppliers}
      mapRow={(s: any) => ({
        id: s.id,
        name: s.name || s.supplierName || "—",
        contactPerson: s.contactPerson || "—",
        email: s.email || "—",
        phone: s.phone || "—",
        address: s.address || "—",
        isActive: s.isActive,

        // Dùng để form update tự động chọn đúng giá trị
        isActiveValue: String(s.isActive ?? true),
      })}
      createFn={(data) => supplierApi.createSupplier(data)}
      updateFn={(id, data) => supplierApi.updateSupplier(id, data)}
      deleteFn={(id) => supplierApi.deleteSupplier(id)}
      buildPayload={(data) => ({
        name: data.name,
        contactPerson: data.contactPerson || null,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
        isActive: data.isActive === "true" || data.isActive === true,
      })}
      searchKeys={["name", "contactPerson"]}
      // ==================== XEM CHI TIẾT & TITLE MODAL ====================
      showDetailButton={true}
      detailTitle="Chi tiết nhà cung cấp"
      // Title động cho modal thêm và sửa
      addTitle="Thêm nhà cung cấp mới"
      editTitle="Chỉnh sửa nhà cung cấp"
    />
  );
}
