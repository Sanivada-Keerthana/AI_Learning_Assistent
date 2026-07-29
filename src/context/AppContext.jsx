import { createContext, useContext, useMemo, useState } from "react";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [activeTopic, setActiveTopic] = useState("arrays");
  const [selectedProblem, setSelectedProblem] = useState("binary-search");
  const [aiDraft, setAiDraft] = useState({
    explanation: "",
    visualization: "",
    notes: "",
    quiz: [],
    recommendations: [],
  });

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      activeTopic,
      setActiveTopic,
      selectedProblem,
      setSelectedProblem,
      aiDraft,
      setAiDraft,
    }),
    [profile, activeTopic, selectedProblem, aiDraft]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }

  return context;
};