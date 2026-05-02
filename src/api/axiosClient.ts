import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://smart-warehouse-sdv6.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export { axiosClient };
