import VisualizationFrame from "../core/VisualizationFrame";
import { buildArraySteps } from "../core/stepGenerators";
import { Text } from "../../ui/Typography";

function LinkedListVisualizer({ values = [] }) {
  const steps = buildArraySteps(values);
  return (
    <VisualizationFrame
      title="Linked List"
      description="Visualization coming soon."
      steps={steps}
      initialState={{ values }}
      renderStep={(step) => (
        <div className="space-y-3">
          <Text className="font-medium text-text-primary">{step?.message}</Text>
          <Text className="text-sm text-text-secondary">Linked list visualization will be added in a future update.</Text>
        </div>
      )}
      renderSummary={() => <Text className="text-sm text-text-secondary">Extension point for linked list visualization.</Text>}
    />
  );
}

export default LinkedListVisualizer;
