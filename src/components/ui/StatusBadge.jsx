import { cn } from "../../lib/utils/cn";

function StatusBadge({ children, className }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-primary-500/20 bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-200", className)}>
      {children}
    </span>
  );
}

export default StatusBadge;
