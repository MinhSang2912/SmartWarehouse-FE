import { axiosClient } from "./axiosClient";

export const supplierApi = {
  getSuppliers: async () => {
    const res = await axiosClient.get("/suppliers");
    return res.data;
  },
  getSupplierById: async (id: number) => {
    const res = await axiosClient.get(`/suppliers/${id}`);
    return res.data;
  },
  createSupplier: async (data: any) => {
    const res = await axiosClient.post("/suppliers", data);
    return res.data;
  },
  updateSupplier: async (id: number, data: any) => {
    const res = await axiosClient.patch(`/suppliers/${id}`, data);
    return res.data;
  },
  deleteSupplier: async (id: number) => {
    const res = await axiosClient.delete(`/suppliers/${id}`);
    return res.data;
  },
};
