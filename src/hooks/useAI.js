import { useCallback, useState } from "react";

import {
  explainTopic,
  explainProblem,
  generateCode,
  generateAlgorithm,
  generateDryRun,
  generateNotes,
  generateQuiz,
  generateVisualization,
  evaluateTeachBack,
  getAdaptiveDecision,
  chatWithTutor,
  regenerateLesson,
} from "../services/aiService";

function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback(async (apiCall) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiCall();
      return data;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const explainTopicRequest = useCallback((topicId) => request(() => explainTopic(topicId)), [request]);
  const explainProblemRequest = useCallback((problemId) => request(() => explainProblem(problemId)), [request]);
  const generateCodeRequest = useCallback((params) => request(() => generateCode(params)), [request]);
  const generateAlgorithmRequest = useCallback((problemId) => request(() => generateAlgorithm(problemId)), [request]);
  const generateDryRunRequest = useCallback((params) => request(() => generateDryRun(params)), [request]);
  const generateVisualizationRequest = useCallback((params) => request(() => generateVisualization(params)), [request]);
  const generateNotesRequest = useCallback((params) => request(() => generateNotes(params)), [request]);
  const generateQuizRequest = useCallback((params) => request(() => generateQuiz(params)), [request]);
  const evaluateTeachBackRequest = useCallback((params) => request(() => evaluateTeachBack(params)), [request]);
  const getAdaptiveDecisionRequest = useCallback((topicId) => request(() => getAdaptiveDecision(topicId)), [request]);
  const chatWithTutorRequest = useCallback((params) => request(() => chatWithTutor(params)), [request]);
  const regenerateLessonRequest = useCallback((params) => request(() => regenerateLesson(params)), [request]);

  return {
    loading,
    error,
    explainTopicRequest,
    explainProblemRequest,
    generateCodeRequest,
    generateAlgorithmRequest,
    generateDryRunRequest,
    generateVisualizationRequest,
    generateNotesRequest,
    generateQuizRequest,
    evaluateTeachBackRequest,
    getAdaptiveDecisionRequest,
    chatWithTutorRequest,
    regenerateLessonRequest,
  };
}

export default useAI;
