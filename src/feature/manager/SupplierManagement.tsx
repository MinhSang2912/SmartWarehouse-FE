import CrudPage from "../../components/manager/CrudPage";
import { supplierApi } from "../../api/SupplierApi";

export default function SupplierManagement() {
  return (
    <CrudPage
      title="Quản lý nhà cung cấp"
      subtitle="Thêm, sửa, xóa thông tin nhà cung cấp"
      // ==================== CÁC CỘT TRONG BẢNG ====================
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
        {
          key: "email",
          label: "Email",
          type: "email",
          required: false,
        },
        {
          key: "phone",
          label: "Số điện thoại",
          type: "text",
          required: false,
        },
        {
          key: "address",
          label: "Địa chỉ",
          type: "text",
          required: false,
        },
      ]}
      // ==================== API & DATA MAPPING ====================
      fetchFn={supplierApi.getSuppliers}
      mapRow={(s: any) => ({
        id: s.id,
        name: s.name || "—",
        contactPerson: s.contactPerson || "—",
        email: s.email || "—",
        phone: s.phone || "—",
        address: s.address || "—",
        isActive: s.isActive ?? true,

        // Giá trị dùng cho form (nếu sau này thêm field isActive)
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
      // ==================== XEM CHI TIẾT (ĐÃ FIX HOÀN CHỈNH) ====================
      showDetailButton={true}
      detailTitle="Chi tiết nhà cung cấp"
      detailFields={[
        { key: "id", label: "Mã nhà cung cấp" },
        { key: "name", label: "Tên nhà cung cấp" },
        { key: "contactPerson", label: "Người liên lạc" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Số điện thoại" },
        { key: "address", label: "Địa chỉ", isLongText: true },
        {
          key: "isActive",
          label: "Trạng thái",
          isStatus: true,
        },
      ]}
      // ==================== TITLE MODAL ====================
      addTitle="Thêm nhà cung cấp mới"
      editTitle="Chỉnh sửa nhà cung cấp"
    />
  );
}
