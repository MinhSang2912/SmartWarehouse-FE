import { axiosClient } from "./axiosClient";

export const inventoryApi = {
  getInventories: async () => {
    const res = await axiosClient.get("/inventories");
    return res.data;
  },
};
