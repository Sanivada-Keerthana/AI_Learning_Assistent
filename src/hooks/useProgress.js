import { useEffect, useState } from "react";
import { getProgress } from "../services/progressService";

export default function useProgress() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshProgress = async () => {
    try {
      setLoading(true);

      const data = await getProgress();

      setProgress(data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProgress();
  }, []);

  return {
    progress,
    loading,
    error,
    refreshProgress,
  };
}