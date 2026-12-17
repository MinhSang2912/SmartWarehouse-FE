import CrudPage from "../../components/manager/CrudPage";
import { categoryApi } from "../../api/CategoryApi";

export default function CategoryManagement() {
  return (
    <CrudPage
      title="Danh mục"
      addButtonLabel="Thêm danh mục"
      addTitle="Thêm danh mục mới"
      editTitle="Chỉnh sửa danh mục"
      searchPlaceholder="Tìm theo tên danh mục..."
      columns={[
        { key: "id", label: "Mã" },
        { key: "name", label: "Tên danh mục" },
        { key: "description", label: "Mô tả" },
        { key: "isActive", label: "Trạng thái" },
      ]}
      fields={[
        { key: "name", label: "Tên danh mục", type: "text", required: true },
        {
          key: "description",
          label: "Mô tả",
          type: "textarea",
          required: false,
        },
      ]}
      fetchFn={categoryApi.getCategories}
      mapRow={(c: any) => ({
        id: c.id,
        name: c.name || c.categoryName || "—",
        description: c.description || "—",
        isActive: c.isActive,
      })}
      createFn={(data) => categoryApi.createCategory(data)}
      updateFn={(id, data) => categoryApi.updateCategory(id, data)}
      deleteFn={(id) => categoryApi.deleteCategory(id)}
      buildPayload={(data) => ({
        name: data.name,
        description: data.description || null,
        isActive: data.isActive === "true" || data.isActive === true,
      })}
      searchKeys={["name"]}
    />
  );
}
