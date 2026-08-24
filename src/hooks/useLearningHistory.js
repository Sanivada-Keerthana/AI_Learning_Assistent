import { useCallback } from "react";
import {
  startLearning as start,
  updateLearning as update,
  completeLearning as complete,
} from "../services/historyService";

export default function useLearningHistory() {
  const startLearning = useCallback((topicId) => start(topicId), []);
  const updateLearning = useCallback((historyId, time, progress) => update(historyId, time, progress), []);
  const completeLearning = useCallback((historyId) => complete(historyId), []);

  return {
    startLearning,
    updateLearning,
    completeLearning,
  };
}
