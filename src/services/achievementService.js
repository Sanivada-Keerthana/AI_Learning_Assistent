import apiClient from "./apiClient";

export const getAchievements = async () => {

  const response =
    await apiClient.get("/achievements");

  return response.data;
};