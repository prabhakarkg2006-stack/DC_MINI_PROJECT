
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getHealth = async () => {
  const response = await API.get("/health");
  return response.data;
};

export const getServers = async () => {
  const response = await API.get("/servers");
  return response.data;
};

export const getStats = async () => {
  const response = await API.get("/stats");
  return response.data;
};

export const getHistory = async (limit = 100) => {
  const response = await API.get(`/history?limit=${limit}`);
  return response.data;
};

export const dispatchRequest = async (payload = {}) => {
  const response = await API.post("/dispatch", { payload });
  return response.data;
};

export const updateServerStatus = async (serverId, status) => {
  const response = await API.put(`/servers/${serverId}/status`, {
    status,
  });
  return response.data;
};

export default API;
