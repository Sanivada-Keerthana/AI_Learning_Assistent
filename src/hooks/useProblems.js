import { useEffect, useState } from "react";
import {
  getProblems,
  searchProblems,
  filterProblems,
} from "../services/problemService";

export default function useProblems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshProblems = async () => {
    try {
      setLoading(true);

      const data = await getProblems();

      setProblems(data);

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const search = async (keyword) => {
    try {
      setLoading(true);

      if (!keyword.trim()) {
        return await refreshProblems();
      }

      const data = await searchProblems(keyword);

      setProblems(data);

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async ({ search, topic, difficulty } = {}) => {
    try {
      setLoading(true);

      const data = await filterProblems({ search, topic, difficulty });

      setProblems(data);

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProblems();
  }, []);

  return {
    problems,
    loading,
    error,
    search,
    refreshProblems,
    applyFilters,
  };
}
