import apiClient from "./apiClient";

export const getNotes = async () => {
  const res = await apiClient.get("/notes");
  return res.data;
};

export const createNote = async (note) => {
  const res = await apiClient.post("/notes", note);
  return res.data;
};

export const updateNote = async (id, note) => {
  const res = await apiClient.put(`/notes/${id}`, note);
  return res.data;
};

export const deleteNote = async (id) => {
  await apiClient.delete(`/notes/${id}`);
};

export const downloadNote = async (id) => {
  const res = await apiClient.get(
    `/notes/${id}/download`,
    {
      responseType: "blob",
    }
  );

  return res.data;
};