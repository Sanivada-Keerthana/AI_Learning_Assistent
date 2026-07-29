import data from "../data/problems.json";

export const getProblems = async () => {
  return data.problems;
};

export const getProblemById = async (id) => {
  return data.problems.find((problem) => problem.id === id);
};