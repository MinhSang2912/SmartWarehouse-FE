import { axiosClient } from "./axiosClient";

export const DashBroadApi = {
  getStats: (warehouseId: number) =>
    axiosClient.get("/dashboard/stats", { params: { warehouseId } }),

  getProductStock: (warehouseId: number) =>
    axiosClient.get("/dashboard/product-stock", { params: { warehouseId } }),

  getImportExport: (warehouseId: number, month: number) =>
    axiosClient.get("/dashboard/import-export", {
      params: { warehouseId, month },
    }),
};
