import apiClient from "./apiClient";

export const getBookmarks = async () => {
  const response = await apiClient.get("/bookmarks");

  return response.data;
};

export const addBookmark = async (
  itemType,
  itemId
) => {
  const response = await apiClient.post(
    "/bookmarks",
    {
      item_type: itemType,
      item_id: itemId,
    }
  );

  return response.data;
};

export const removeBookmark = async (
  bookmarkId
) => {
  const response = await apiClient.delete(
    `/bookmarks/${bookmarkId}`
  );

  return response.data;
};