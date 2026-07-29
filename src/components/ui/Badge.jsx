import { cn } from "../../lib/utils/cn";

const variants = {
  default: "bg-primary-500/15 text-primary-100 border-primary-500/25",
  success: "bg-success/15 text-green-300 border-success/25",
  warning: "bg-warning/15 text-amber-200 border-warning/25",
  error: "bg-error/15 text-red-300 border-error/25",
  neutral: "bg-glass text-text-secondary border-border-default",
};

const sizes = {
  sm: "px-2 py-0.5 text-[10px] rounded-md",
  md: "px-2.5 py-1 text-xs rounded-lg",
};

function Badge({ variant = "default", size = "md", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border font-medium",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;