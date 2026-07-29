import { cn } from "../../lib/utils/cn";

const variants = {
  success: "border-success/30 bg-success/10 text-green-200",
  error: "border-error/30 bg-error/10 text-red-200",
  warning: "border-warning/30 bg-warning/10 text-amber-200",
  info: "border-info/30 bg-info/10 text-blue-200",
};

function ToastItem({ toast, onDismiss }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-card backdrop-blur-xl",
        "animate-in fade-in slide-in-from-top-2 duration-300",
        variants[toast.type]
      )}
    >
      <div className="flex-1">
        {toast.title && <p className="text-sm font-medium">{toast.title}</p>}
        {toast.message && <p className="mt-0.5 text-sm opacity-90">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="rounded-md px-1 text-sm opacity-70 transition hover:opacity-100"
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-3"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}