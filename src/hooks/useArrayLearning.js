import { useCallback, useEffect, useState } from "react";
import arrayLearningService from "../services/arrayLearningService";

export default function useArrayLearning() {
  const [content, setContent] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      const data = await arrayLearningService.getContent();
      setContent(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProblems = useCallback(async () => {
    try {
      const data = await arrayLearningService.getProblems();
      setProblems(data);
    } catch (err) {
      console.error("Failed to load problems:", err);
    }
  }, []);

  const regenerateContent = useCallback(async () => {
    try {
      const data = await arrayLearningService.generateContent();
      setContent(data);
      return data;
    } catch (err) {
      setError(err);
      return null;
    }
  }, []);

  const fetchProblem = useCallback(async (slug) => {
    return await arrayLearningService.getProblem(slug);
  }, []);

  const fetchProblemTeaching = useCallback(async (slug, regenerate = false) => {
    return await arrayLearningService.getProblemTeaching(slug, regenerate);
  }, []);

  const fetchProblemNotes = useCallback(async (slug, regenerate = false) => {
    return await arrayLearningService.getProblemNotes(slug, regenerate);
  }, []);

  const fetchProblemQuiz = useCallback(async (slug, regenerate = false) => {
    return await arrayLearningService.getProblemQuiz(slug, regenerate);
  }, []);

  const fetchProblemHint = useCallback(async (slug, hintNumber = 1) => {
    return await arrayLearningService.getProblemHint(slug, hintNumber);
  }, []);

  const evaluateTeachBack = useCallback(async (explanation) => {
    return await arrayLearningService.evaluateTeachBack(explanation);
  }, []);

  const evaluateProblemTeachBack = useCallback(async (slug, explanation) => {
    return await arrayLearningService.evaluateProblemTeachBack(slug, explanation);
  }, []);

  useEffect(() => {
    fetchContent();
    fetchProblems();
  }, [fetchContent, fetchProblems]);

  return {
    content,
    problems,
    loading,
    error,
    fetchContent,
    regenerateContent,
    fetchProblem,
    fetchProblemTeaching,
    fetchProblemNotes,
    fetchProblemQuiz,
    fetchProblemHint,
    evaluateTeachBack,
    evaluateProblemTeachBack,
  };
}
