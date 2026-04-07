import { axiosClient } from "./axiosClient";

export const userApi = {
  getUsers: async () => {
    const res = await axiosClient.get("/users");
    return res.data;
  },
  createUser: async (data: any) => {
    const res = await axiosClient.post("/users", data);
    return res.data;
  },
  updateUser: async (id: number, data: any) => {
    const res = await axiosClient.patch(`/users/${id}`, data);
    return res.data;
  },
  deleteUser: async (id: number) => {
    const res = await axiosClient.delete(`/users/${id}`);
    return res.data;
  },
};
