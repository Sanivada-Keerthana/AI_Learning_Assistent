import { cn } from "../../lib/utils/cn";

function PageContainer({ children, className, centered = false, maxWidth = "7xl" }) {
  const maxWidthClass = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "7xl": "max-w-7xl",
    full: "max-w-full",
  }[maxWidth];

  return (
    <div className="min-h-screen bg-bg-base bg-[radial-gradient(ellipse_at_top,_rgb(109_40_217_/_0.18),_transparent_55%)]">
      <div
        className={cn(
          "mx-auto w-full px-4 py-6 sm:px-6 lg:px-8",
          maxWidthClass,
          centered && "flex min-h-screen flex-col items-center justify-center",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

export default PageContainer;