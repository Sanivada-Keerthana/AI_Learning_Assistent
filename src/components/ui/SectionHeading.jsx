import { cn } from "../../lib/utils/cn";
import { Heading, Text } from "./Typography";

function SectionHeading({
  title,
  subtitle,
  action,
  align = "left",
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "items-center text-center sm:flex-col sm:items-center",
        className
      )}
    >
      <div className="space-y-2">
        <Heading as="h2" level="h3">
          {title}
        </Heading>
        {subtitle && <Text variant="muted">{subtitle}</Text>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default SectionHeading;