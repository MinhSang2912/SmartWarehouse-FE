import { axiosClient } from "./axiosClient";

export const importApi = {
  getImports: () => axiosClient.get("/imports"),
  createImport: (data: any) => axiosClient.post("/imports", data),
  updateImport: (id: number, data: any) =>
    axiosClient.patch(`/imports/${id}`, data),
};

export const importDetailApi = {
  getImportDetails: () => axiosClient.get("/import-details"),
  createImportDetail: (data: any) => axiosClient.post("/import-details", data),
};
