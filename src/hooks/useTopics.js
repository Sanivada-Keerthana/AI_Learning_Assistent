import { useEffect, useState } from "react";
import { getTopics, searchTopics, getTopicsByCategory, filterTopics } from "../services/topicService";

export default function useTopics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshTopics = async () => {
    try {
      setLoading(true);

      const data = await getTopics();

      setTopics(data);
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
        return await refreshTopics();
      }

      const data = await searchTopics(keyword);

      setTopics(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const filterByCategory = async (category) => {
    try {
      setLoading(true);

      const data = await getTopicsByCategory(category);

      setTopics(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async ({ search, category, difficulty } = {}) => {
    try {
      setLoading(true);

      const data = await filterTopics({ search, category, difficulty });

      setTopics(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshTopics();
  }, []);

  return {
    topics,
    loading,
    error,
    search,
    refreshTopics,
    filterByCategory,
    applyFilters,
  };
}
