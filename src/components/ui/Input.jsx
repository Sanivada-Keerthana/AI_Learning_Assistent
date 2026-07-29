import { cn } from "../../lib/utils/cn";

const labelVariants = {
  dark: "text-sm font-medium text-text-secondary",
  light: "text-sm font-medium text-gray-700",
};

const inputVariants = {
  dark: cn(
    "h-11 w-full rounded-xl border bg-bg-muted/80 px-4 text-sm text-text-primary",
    "placeholder:text-text-disabled transition-colors duration-200",
    "border-border-default hover:border-border-strong",
    "focus:border-primary-500/50 focus:bg-bg-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20"
  ),
  light: cn(
    "h-11 w-full rounded-xl border bg-white px-4 text-sm text-gray-900",
    "placeholder:text-gray-400 transition-colors duration-200",
    "border-gray-200 hover:border-gray-300",
    "focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
  ),
};

function Input({
  id,
  label,
  hint,
  error,
  leftIcon,
  rightIcon,
  variant = "dark",
  className,
  wrapperClassName,
  ...props
}) {
  const inputId = id ?? props.name;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={cn("flex w-full flex-col gap-2", wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className={labelVariants[variant]}>
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          className={cn(
            inputVariants[variant],
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            error && "border-error/50 focus:border-error/50 focus:ring-error/20",
            className
          )}
          {...props}
        />

        {rightIcon && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted">
            {rightIcon}
          </span>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className="text-xs text-text-muted">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;