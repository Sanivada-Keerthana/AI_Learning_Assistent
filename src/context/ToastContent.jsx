import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { ToastContainer } from "../components/ui/Toast";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    ({ type = "info", title, message, duration = 4000 }) => {
      const id = crypto.randomUUID();

      setToasts((current) => [...current, { id, type, title, message }]);

      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      toast,
      success: (payload) => toast({ ...payload, type: "success" }),
      error: (payload) => toast({ ...payload, type: "error" }),
      warning: (payload) => toast({ ...payload, type: "warning" }),
      info: (payload) => toast({ ...payload, type: "info" }),
    }),
    [toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}