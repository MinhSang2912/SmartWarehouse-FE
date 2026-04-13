import { axiosClient } from "./axiosClient";

export const inventoryApi = {
  getInventories: async () => {
    const res = await axiosClient.get("/inventories");
    return res.data;
  },
  updateInventory: async (data: any) => {
    const res = await axiosClient.patch("/inventories", data);
    return res.data;
  },

  deleteInventory: async (data: any) => {
    const res = await axiosClient.delete("/inventories", { data });
    return res.data;
  },

  getByProductAndWarehouse: (productId: any, warehouseId: number) =>
    axiosClient.get(
      `/inventories/product/${productId}/warehouse/${warehouseId}`,
    ),
};

export const inventoryLogApi = {
  getLogs: () => axiosClient.get("/inventory-logs"),
  createLog: (data: any) => axiosClient.post("/inventory-logs", data),
};
