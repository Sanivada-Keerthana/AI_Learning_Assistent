import apiClient from "./apiClient";

// Get logged-in user's profile
export const getProfile = async () => {
  const response = await apiClient.get("/profile");
  return response.data;
};

// Update profile
export const updateProfile = async (profileData) => {
  const response = await apiClient.put("/profile", profileData);
  return response.data;
};