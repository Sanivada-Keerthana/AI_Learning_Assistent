import apiClient from "./apiClient";

export const getRecommendations = async () => {

  const response =
    await apiClient.get("/recommendations");

  return response.data;
};