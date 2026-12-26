
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || https://foodbridge-backend-655c.onrender.com/api,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
