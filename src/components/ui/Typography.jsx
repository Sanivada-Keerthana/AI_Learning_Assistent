import { cn } from "../../lib/utils/cn";

const headingStyles = {
  h1: "text-3xl sm:text-4xl font-semibold tracking-tight text-text-primary",
  h2: "text-2xl sm:text-3xl font-semibold tracking-tight text-text-primary",
  h3: "text-xl sm:text-2xl font-medium text-text-primary",
  h4: "text-lg font-medium text-text-primary",
};

export function Heading({ as: Tag = "h2", level = "h2", className, children, ...props }) {
  const Component = Tag === "h1" || Tag === "h2" || Tag === "h3" || Tag === "h4" ? Tag : level;
  const styleKey = typeof Component === "string" ? Component : level;
  return (
    <Component className={cn(headingStyles[styleKey] ?? headingStyles.h2, className)} {...props}>
      {children}
    </Component>
  );
}

const textVariants = {
  body: "text-base text-text-secondary leading-relaxed",
  muted: "text-sm text-text-muted leading-relaxed",
  small: "text-xs text-text-muted leading-normal",
  label: "text-sm font-medium text-text-secondary",
};

export function Text({ variant = "body", as: Tag = "p", className, children, ...props }) {
  return (
    <Tag className={cn(textVariants[variant], className)} {...props}>
      {children}
    </Tag>
  );
}