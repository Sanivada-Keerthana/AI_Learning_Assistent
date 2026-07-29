import { cn } from "../../lib/utils/cn";

const sizes = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-10 border-[3px]",
};

function Spinner({ size = "md", label = "Loading", className }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "animate-spin rounded-full border-primary-400 border-t-transparent",
        sizes[size],
        className
      )}
    />
  );
}

export default Spinner;