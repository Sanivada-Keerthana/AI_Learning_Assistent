import topics from "../data/topics.json";

export const getTopics = async () => {
  return topics;
};

export const getTopicById = async (id) => {
  return topics.find((topic) => topic.id === id);
};