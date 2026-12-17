import CrudPage from "../../components/manager/CrudPage";
import { supplierApi } from "../../api/SupplierApi";

export default function SupplierManagement() {
  return (
    <CrudPage
      title="Nhà cung cấp"
      addButtonLabel="Thêm nhà cung cấp"
      addTitle="Thêm nhà cung cấp mới"
      editTitle="Chỉnh sửa nhà cung cấp"
      searchPlaceholder="Tìm theo tên nhà cung cấp, người liên hệ..."
      columns={[
        { key: "id", label: "Mã" },
        { key: "name", label: "Tên nhà cung cấp" },
        { key: "contactPerson", label: "Người liên hệ" },
        { key: "phone", label: "Số điện thoại" },
        { key: "isActive", label: "Trạng thái" },
      ]}
      fields={[
        {
          key: "name",
          label: "Tên nhà cung cấp",
          type: "text",
          required: true,
        },
        {
          key: "contactPerson",
          label: "Người liên hệ",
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
          type: "textarea",
          required: false,
        },
      ]}
      fetchFn={supplierApi.getSuppliers}
      mapRow={(s: any) => ({
        id: s.id,
        name: s.name || "—",
        contactPerson: s.contactPerson || "—",
        email: s.email || "—",
        phone: s.phone || "—",
        address: s.address || "—",
        isActive: s.isActive ?? true,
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
      showDetailButton={true}
      detailTitle="Chi tiết nhà cung cấp"
      detailFields={[
        { key: "id", label: "Mã nhà cung cấp" },
        { key: "name", label: "Tên nhà cung cấp" },
        { key: "contactPerson", label: "Người liên hệ" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Số điện thoại" },
        { key: "address", label: "Địa chỉ", isLongText: true },
        { key: "isActive", label: "Trạng thái", isStatus: true },
      ]}
    />
  );
}
