import apiClient from "./apiClient";

export const getProblems = async () => {
  const response = await apiClient.get("/problems");
  return response.data;
};

export const getProblemById = async (id) => {
  const response = await apiClient.get(`/problems/${id}`);
  return response.data;
};

export const searchProblems = async (search) => {
  const response = await apiClient.get("/problems", {
    params: {
      search,
    },
  });

  return response.data;
};

export const filterProblems = async ({ search, topic, difficulty } = {}) => {
  const response = await apiClient.get("/problems", {
    params: {
      search: search || undefined,
      topic: topic || undefined,
      difficulty: difficulty || undefined,
    },
  });

  return response.data;
};
