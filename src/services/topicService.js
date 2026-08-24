import apiClient from "./apiClient";

export const getTopics = async () => {
  const response = await apiClient.get("/topics");
  return response.data;
};

export const getTopic = async (id) => {
  const response = await apiClient.get(`/topics/${id}`);
  return response.data;
};

export const searchTopics = async (search) => {
  const response = await apiClient.get("/topics", {
    params: {
      search,
    },
  });

  return response.data;
};

export const getTopicsByCategory = async (category) => {
  const response = await apiClient.get("/topics/category", {
    params: {
      category,
    },
  });

  return response.data;
};

export const filterTopics = async ({ search, category, difficulty } = {}) => {
  const response = await apiClient.get("/topics", {
    params: {
      search: search || undefined,
      category: category || undefined,
      difficulty: difficulty || undefined,
    },
  });

  return response.data;
};

// Keep the learning page on the same service contract as the topic list.
export const getTopicContent = async (id) => {
  const response = await apiClient.get(`/topics/${id}/content`);
  return response.data;
};

export const getTopicById = getTopic;
