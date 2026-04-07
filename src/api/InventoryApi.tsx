import { axiosClient } from "./axiosClient";

export const inventoryApi = {
  getInventories: async () => {
    const res = await axiosClient.get("/inventories");
    return res.data;
  },
  createInventory: async (data: any) => {
    const res = await axiosClient.post("/inventories", data);
    return res.data;
  },
  updateInventory: async (id: number, data: any) => {
    const res = await axiosClient.put(`/inventories/${id}`, data);
    return res.data;
  },
  deleteInventory: async (id: number) => {
    const res = await axiosClient.delete(`/inventories/${id}`);
    return res.data;
  },
};
