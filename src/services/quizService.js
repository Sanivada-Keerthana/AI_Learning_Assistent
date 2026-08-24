import apiClient from "./apiClient";

export const getQuiz = async (topicId) => {
  const response = await apiClient.get(`/quiz/${topicId}`);
  return response.data;
};

export const submitQuiz = async (payload) => {
  const response = await apiClient.post("/quiz/submit", payload);
  return response.data;
};