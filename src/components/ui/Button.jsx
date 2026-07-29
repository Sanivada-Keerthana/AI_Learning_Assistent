import { cn } from "../../lib/utils/cn";
import Spinner from "./Spinner";

const variants = {
  primary:
    "bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-glow hover:from-primary-500 hover:to-primary-400 border border-primary-500/30",
  secondary:
    "bg-bg-muted text-text-primary border border-border-default hover:bg-bg-subtle hover:border-border-strong",
  ghost:
    "bg-transparent text-text-secondary hover:bg-glass-hover hover:text-text-primary",
  outline:
    "bg-transparent text-primary-400 border border-primary-500/40 hover:bg-primary-500/10 hover:text-primary-100",
  danger:
    "bg-error/15 text-red-300 border border-error/30 hover:bg-error/25",
};

const sizes = {
  sm: "h-9 px-3 text-sm gap-1.5 rounded-lg",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2.5 rounded-xl",
};

function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  children,
  type = "button",
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? <Spinner size="sm" className="border-current border-t-transparent" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}

export default Button;