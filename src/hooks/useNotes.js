import { useEffect, useState } from "react";
import { getNotes } from "../services/notesService";

export default function useNotes() {

  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshNotes = async () => {

    try {

      setLoading(true);

      const data = await getNotes();

      setNotes(data);

      setError(null);

    } catch (err) {

      setError(err);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    refreshNotes();

  }, []);

  return {

    notes,
    loading,
    error,
    refreshNotes,

  };

}