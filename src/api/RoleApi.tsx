import { axiosClient } from "./axiosClient";

export const roleApi = {
  getRoles: async () => {
    const res = await axiosClient.get("/roles");
    return res.data;
  },
};
