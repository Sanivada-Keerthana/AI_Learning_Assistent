import { useEffect, useState } from "react";
import { getQuiz } from "../services/quizService";

export default function useQuiz(topicId) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshQuiz = async () => {
    try {
      setLoading(true);

      const data = await getQuiz(topicId);

      setQuestions(data);

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (topicId) {
      refreshQuiz();
    }
  }, [topicId]);

  return {
    questions,
    loading,
    error,
    refreshQuiz,
  };
}