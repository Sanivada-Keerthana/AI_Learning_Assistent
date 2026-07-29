import { cn } from "../../lib/utils/cn";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
};

const statusColors = {
  online: "bg-success",
  offline: "bg-text-disabled",
  busy: "bg-error",
};

function Avatar({
  src,
  alt = "",
  name,
  size = "md",
  status,
  className,
}) {
  const initials = name
    ? name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-full",
          "border border-border-strong bg-bg-subtle font-semibold text-text-primary",
          sizes[size]
        )}
      >
        {src ? (
          <img src={src} alt={alt || name || "User avatar"} className="size-full object-cover" />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>

      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-bg-base",
            statusColors[status]
          )}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
}

export default Avatar;