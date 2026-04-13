import { axiosClient } from "./axiosClient";

export const exportApi = {
  getExports: () => axiosClient.get("/exports"),
  createExport: (data: any) => axiosClient.post("/exports", data),
  updateExport: (id: number, data: any) =>
    axiosClient.patch(`/exports/${id}`, data),
};

export const exportDetailApi = {
  getExportDetails: () => axiosClient.get("/export-details"),
  createExportDetail: (data: any) => axiosClient.post("/export-details", data),
};
