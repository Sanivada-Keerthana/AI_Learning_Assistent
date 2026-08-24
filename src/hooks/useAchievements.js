import { useEffect, useState } from "react";

import {
  getAchievements,
} from "../services/achievementService";

export default function useAchievements() {

  const [achievements, setAchievements] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);


  useEffect(() => {

    let mounted = true;


    const loadAchievements = async () => {

      try {

        const data =
          await getAchievements();


        if (mounted) {

          setAchievements(
            Array.isArray(data)
              ? data
              : []
          );

        }

      } catch (err) {

        console.error(
          "Failed to load achievements:",
          err
        );

        if (mounted) {

          setError(err);

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    };


    loadAchievements();


    return () => {

      mounted = false;

    };

  }, []);


  return {
    achievements,
    loading,
    error,
  };
}