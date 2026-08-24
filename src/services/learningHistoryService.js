import apiClient from "./apiClient";

export const createLearningHistory = async (topicId) => {
    const res = await apiClient.post(
        "/learning-history",
        {
            topic_id: topicId,
        }
    );

    return res.data;
};

export const updateLearningHistory = async (
    historyId,
    progress,
    timeSpent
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

export const getLearningHistory = async () => {
    const res = await apiClient.get(
        "/learning-history"
    );

    return res.data;
};