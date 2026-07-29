import { useEffect, useState } from "react";
import { getDashboard } from "../services/dashboardService";

export const useRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard().then((dashboard) => {
      setRecommendations(dashboard.recommendations);
      setLoading(false);
    });
  }, []);

  return { recommendations, loading };
};