import { useEffect, useState } from "react";
import { getProfile } from "../services/profileService";

export default function useProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    preferred_language: "",
    preferred_programming_language: "",
    learning_style: "",
    difficulty: "",
    interests: [],
    title: "",
    location: "",
    style: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshProfile = async () => {
    try {
      setLoading(true);

      const data = await getProfile();

      const learningStyle = data.learning_style ?? data.style ?? "";

      setProfile({
        name: data.name ?? "",
        email: data.email ?? "",
        preferred_language: data.preferred_language ?? "",
        preferred_programming_language:
          data.preferred_programming_language ?? data.programming_language ?? "",
        learning_style: learningStyle,
        difficulty: data.difficulty ?? "",
        interests: Array.isArray(data.interests) ? data.interests : [],
        title: data.title ?? "",
        location: data.location ?? "",
        style: learningStyle,
      });

      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  return {
    profile,
    setProfile,
    loading,
    error,
    refreshProfile,
  };
}
