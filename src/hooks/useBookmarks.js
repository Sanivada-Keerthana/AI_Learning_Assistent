import { useCallback, useEffect, useState } from "react";

import {
  addBookmark,
  getBookmarks,
  removeBookmark,
} from "../services/bookmarkService";

export default function useBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshBookmarks = useCallback(async () => {
    try {
      const data = await getBookmarks();
      setBookmarks(Array.isArray(data) ? data : data?.bookmarks || []);
      setError(null);
    } catch (err) {
      console.error("Failed to load bookmarks:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const bookmarkItem = useCallback(async (itemType, itemId) => {
    try {
      await addBookmark(itemType, itemId);
      await refreshBookmarks();
    } catch (err) {
      console.error("Failed to bookmark item:", err);
      setError(err);
    }
  }, [refreshBookmarks]);

  const unbookmarkItem = useCallback(async (bookmarkId) => {
    try {
      await removeBookmark(bookmarkId);
      await refreshBookmarks();
    } catch (err) {
      console.error("Failed to remove bookmark:", err);
      setError(err);
    }
  }, [refreshBookmarks]);

  useEffect(() => {
    let mounted = true;

    const loadBookmarks = async () => {
      try {
        const data = await getBookmarks();
        if (mounted) {
          setBookmarks(Array.isArray(data) ? data : data?.bookmarks || []);
        }
      } catch (err) {
        console.error("Failed to load bookmarks:", err);
        if (mounted) {
          setError(err);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadBookmarks();

    return () => {
      mounted = false;
    };
  }, []);

  return {
    bookmarks,
    loading,
    error,
    bookmarkItem,
    unbookmarkItem,
    refreshBookmarks,
  };
}