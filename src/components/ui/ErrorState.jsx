import { cn } from "../../lib/utils/cn";
import Button from "./Button";
import { Heading, Text } from "./Typography";

function ErrorState({ title = "Something went wrong", description = "Please try again in a moment.", onRetry }) {
  return (
    <div className={cn("rounded-2xl border border-error/20 bg-error/10 p-8 text-center")}> 
      <Heading as="h3" level="h3" className="text-white">
        {title}
      </Heading>
      <Text className="mt-2 text-text-muted">{description}</Text>
      {onRetry ? (
        <div className="mt-5">
          <Button onClick={onRetry}>Try again</Button>
        </div>
      ) : null}
    </div>
  );
}

export default ErrorState;
