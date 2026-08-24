import {
  useEffect,
  useState,
} from "react";

import {
  getRecommendations,
} from "../services/recommendationService";


export default function useRecommendations() {

  const [recommendations, setRecommendations] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);


  useEffect(() => {

    let mounted = true;


    const loadRecommendations = async () => {

      try {

        const data =
          await getRecommendations();


        if (mounted) {

          /*
           * Backend might return:
           *
           * []
           *
           * or
           *
           * { recommendations: [] }
           */

          if (Array.isArray(data)) {

            setRecommendations(data);

          } else {

            setRecommendations(
              data?.recommendations || []
            );

          }

        }

      } catch (err) {

        console.error(
          "Failed to load recommendations:",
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


    loadRecommendations();


    return () => {

      mounted = false;

    };

  }, []);


  return {
    recommendations,
    loading,
    error,
  };
}