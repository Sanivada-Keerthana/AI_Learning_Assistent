import { cn } from "../../lib/utils/cn";
import { Heading, Text } from "./Typography";

function EmptyState({ title, description, action }) {
  return (
    <div className={cn("rounded-2xl border border-dashed border-border-default bg-bg-muted/50 p-8 text-center")}> 
      <Heading as="h3" level="h3" className="text-white">
        {title}
      </Heading>
      <Text className="mt-2 text-text-muted">{description}</Text>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
