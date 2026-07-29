import { cn } from "../../lib/utils/cn";

const variants = {
  default: "bg-gradient-to-r from-primary-600 to-primary-400",
  success: "bg-gradient-to-r from-green-600 to-success",
  warning: "bg-gradient-to-r from-amber-600 to-warning",
};

function ProgressBar({
  value = 0,
  max = 100,
  variant = "default",
  showLabel = false,
  className,
  label,
}) {
  const percent = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="mb-2 flex items-center justify-between text-xs text-text-muted">
          <span>{label ?? "Progress"}</span>
          <span>{Math.round(percent)}%</span>
        </div>
      )}

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-bg-subtle"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? "Progress"}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", variants[variant])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;