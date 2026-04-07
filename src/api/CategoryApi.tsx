import { axiosClient } from "./axiosClient";

export const categoryApi = {
  getCategories: async () => {
    const res = await axiosClient.get("/categories");
    return res.data;
  },
  createCategory: async (data: any) => {
    const res = await axiosClient.post("/categories", data);
    return res.data;
  },
  updateCategory: async (id: number, data: any) => {
    const res = await axiosClient.patch(`/categories/${id}`, data);
    return res.data;
  },
  deleteCategory: async (id: number) => {
    const res = await axiosClient.delete(`/categories/${id}`);
    return res.data;
  },
};
