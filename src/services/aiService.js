import apiClient from "./apiClient";

export const explainTopic = async (topicId) => {
  const response = await apiClient.post(`/ai/topic/explain?topic_id=${encodeURIComponent(topicId)}`);
  return response.data;
};

export const explainProblem = async (problemId) => {
  const response = await apiClient.post(`/ai/problem/explain?problem_id=${encodeURIComponent(problemId)}`);
  return response.data;
};

export const generateCode = async ({ problemId, language = "Python", approach = "optimal" }) => {
  const response = await apiClient.post(`/ai/problem/code?problem_id=${encodeURIComponent(problemId)}&language=${encodeURIComponent(language)}&approach=${encodeURIComponent(approach)}`);
  return response.data;
};

export const generateAlgorithm = async (problemId) => {
  const response = await apiClient.post(`/ai/problem/algorithm?problem_id=${encodeURIComponent(problemId)}`);
  return response.data;
};

export const generateDryRun = async ({ problemId, customInput }) => {
  const response = await apiClient.post(`/ai/problem/dry-run?problem_id=${encodeURIComponent(problemId)}`, customInput || {});
  return response.data;
};

export const generateVisualization = async ({ problemId, customInput }) => {
  const response = await apiClient.post(`/ai/problem/visualization?problem_id=${encodeURIComponent(problemId)}`, customInput || {});
  return response.data;
};

export const generateNotes = async ({ topicId, problemId }) => {
  const params = new URLSearchParams();
  if (topicId) params.set("topic_id", topicId);
  if (problemId) params.set("problem_id", problemId);
  const response = await apiClient.post(`/ai/notes/generate?${params.toString()}`);
  return response.data;
};

export const generateQuiz = async ({ topicId, difficulty = "Medium", numberOfQuestions = 5 }) => {
  const response = await apiClient.post(`/ai/quiz/generate?topic_id=${encodeURIComponent(topicId)}&difficulty=${encodeURIComponent(difficulty)}&number_of_questions=${encodeURIComponent(numberOfQuestions)}`);
  return response.data;
};

export const evaluateTeachBack = async ({ topicId, studentExplanation }) => {
  const response = await apiClient.post(`/ai/teach-back?topic_id=${encodeURIComponent(topicId)}`, { student_explanation: studentExplanation });
  return response.data;
};

export const getAdaptiveDecision = async (topicId) => {
  const params = topicId ? `?topic_id=${encodeURIComponent(topicId)}` : "";
  const response = await apiClient.get(`/ai/adaptive/decision${params}`);
  return response.data;
};

export const chatWithTutor = async ({ message, topicId, problemId, conversationHistory }) => {
  const response = await apiClient.post(`/ai/chat?topic_id=${encodeURIComponent(topicId || "")}`, {
    message,
    topic_id: topicId,
    problem_id: problemId,
    conversation_history: conversationHistory,
  });
  return response.data;
};

export const regenerateLesson = async ({ topicId, previousContent, quizScore, teachBackScore, teachBackFeedback }) => {
  const response = await apiClient.post(
    `/ai/topic/regenerate?topic_id=${encodeURIComponent(topicId)}`,
    {
      previous_content: previousContent,
      quiz_score: quizScore,
      teach_back_score: teachBackScore,
      teach_back_feedback: teachBackFeedback,
    }
  );
  return response.data;
};
