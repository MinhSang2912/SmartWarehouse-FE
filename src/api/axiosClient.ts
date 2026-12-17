import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://localhost:7292/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

export { axiosClient };
