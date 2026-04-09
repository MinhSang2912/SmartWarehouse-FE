import { axiosClient } from "./axiosClient";
export const warehouseApi = {
  getWarehouses: async () => {
    const res = await axiosClient.get("/warehouses");
    return res.data;
  },
  createWarehouse: async (data: any) => {
    const res = await axiosClient.post("/warehouses", data);
    return res.data;
  },
  updateWarehouse: async (id: number, data: any) => {
    const res = await axiosClient.patch(`/warehouses/${id}`, data);
    return res.data;
  },
  deleteWarehouse: async (id: number) => {
    const res = await axiosClient.delete(`/warehouses/${id}`);
    return res.data;
  },
};
