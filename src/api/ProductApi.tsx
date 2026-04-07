import { axiosClient } from "./axiosClient";

export const productApi = {
  getProducts: async () => {
    const res = await axiosClient.get("/products");
    return res.data;
  },
  createProduct: async (data: any) => {
    const res = await axiosClient.post("/products", data);
    return res.data;
  },
  updateProduct: async (id: number, data: any) => {
    const res = await axiosClient.put(`/products/${id}`, data);
    return res.data;
  },
  deleteProduct: async (id: number) => {
    const res = await axiosClient.delete(`/products/${id}`);
    return res.data;
  },
};
