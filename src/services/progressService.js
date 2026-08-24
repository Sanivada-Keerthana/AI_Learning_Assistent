import apiClient from "./apiClient";

export const getProgress = async () => {
  const response = await apiClient.get("/progress");
  return response.data;
};