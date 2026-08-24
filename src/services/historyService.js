import apiClient from "./apiClient";

export const startLearning = async (topicId) => {
  const res = await apiClient.post("/learning-history", {
    topic_id: topicId,
  });

  return res.data;
};

export const updateLearning = async (
  historyId,
  timeSpent,
  progress
) => {
  const res = await apiClient.put(
    `/learning-history/${historyId}`,
    {
      progress,
      time_spent: timeSpent,
    }
  );

  return res.data;
};

export const completeLearning = async (historyId) => {
  const res = await apiClient.put(
    `/learning-history/${historyId}`,
    {
      progress: 100,
    }
  );

  return res.data;
};

export const getHistory = async () => {
  const res = await apiClient.get("/learning-history");

  return res.data;
};

export const getTopicHistory = async (topicId) => {
  const all = await getHistory();
  const records = Array.isArray(all) ? all : all?.history || [];

  return records.filter(
    (record) => record.topic_id === topicId
  );
};
