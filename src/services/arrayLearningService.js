import apiClient from "./apiClient";

const arrayLearningService = {
  getContent: async () => {
    const res = await apiClient.get("/arrays/content");
    return res.data;
  },

  generateContent: async () => {
    const res = await apiClient.post("/arrays/generate");
    return res.data;
  },

  getExamples: async () => {
    const res = await apiClient.get("/arrays/examples");
    return res.data;
  },

  getNotes: async () => {
    const res = await apiClient.get("/arrays/notes");
    return res.data;
  },

  getQuiz: async () => {
    const res = await apiClient.get("/arrays/quiz");
    return res.data;
  },

  submitQuiz: async (answers) => {
    const res = await apiClient.post("/arrays/quiz/submit", { answers });
    return res.data;
  },

  getAdaptiveDecision: async (payload = {}) => {
    const res = await apiClient.post("/arrays/adaptive/decision", payload);
    return res.data;
  },

  getAvatarMessages: async () => {
    const res = await apiClient.get("/arrays/avatar-messages");
    return res.data;
  },

  evaluateTeachBack: async (explanation) => {
    const res = await apiClient.post("/arrays/teach-back", {
      explanation,
    });
    return res.data;
  },

  getVisualizationOptions: async () => {
    const res = await apiClient.get("/arrays/visualization-options");
    return res.data;
  },

  visualizeOperation: async (operation, values, options = {}) => {
    const res = await apiClient.post("/arrays/visualize", {
      operation,
      values,
      ...options,
    });
    return res.data;
  },

  visualizeTwoSum: async (values, target) => {
    const res = await apiClient.post("/arrays/problem/two-sum/visualize", {
      values,
      target,
    });
    return res.data;
  },

  visualizeMaximumSubarray: async (values) => {
    const res = await apiClient.post("/arrays/problem/maximum-subarray/visualize", {
      values,
    });
    return res.data;
  },

  visualizeRainWater: async (values) => {
    const res = await apiClient.post("/arrays/problem/trapping-rain-water/visualize", {
      values,
    });
    return res.data;
  },

  getProblems: async () => {
    const res = await apiClient.get("/arrays/problems");
    return res.data;
  },

  getProblem: async (slug) => {
    const res = await apiClient.get(`/arrays/problems/${slug}`);
    return res.data;
  },

  getProblemTeaching: async (slug, regenerate = false) => {
    const res = await apiClient.get(`/arrays/problems/${slug}/teaching`, {
      params: { regenerate },
    });
    return res.data;
  },

  getProblemNotes: async (slug, regenerate = false) => {
    const res = await apiClient.get(`/arrays/problems/${slug}/notes`, {
      params: { regenerate },
    });
    return res.data;
  },

  getProblemQuiz: async (slug, regenerate = false) => {
    const res = await apiClient.get(`/arrays/problems/${slug}/quiz`, {
      params: { regenerate },
    });
    return res.data;
  },

  getProblemHint: async (slug, hintNumber = 1) => {
    const res = await apiClient.get(`/arrays/problems/${slug}/hint`, {
      params: { hint_number: hintNumber },
    });
    return res.data;
  },

  evaluateProblemTeachBack: async (slug, explanation) => {
    const res = await apiClient.post(`/arrays/problems/${slug}/teach-back`, {
      explanation,
    });
    return res.data;
  },
};

export default arrayLearningService;
