import { useEffect, useState } from "react";
import { getQuiz } from "../services/quizService";

export const useQuiz = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadQuiz = async () => {
      try {
        const data = await getQuiz();
        if (isMounted) {
          setQuestions(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadQuiz();

    return () => {
      isMounted = false;
    };
  }, []);

  return { questions, loading, error };
};
