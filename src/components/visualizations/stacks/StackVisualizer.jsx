import VisualizationFrame from "../core/VisualizationFrame";
import { buildArraySteps } from "../core/stepGenerators";
import { Text } from "../../ui/Typography";

function StackVisualizer({ values = [] }) {
  const steps = buildArraySteps(values);
  return (
    <VisualizationFrame
      title="Stack"
      description="Visualization coming soon."
      steps={steps}
      initialState={{ values }}
      renderStep={(step) => (
        <div className="space-y-3">
          <Text className="font-medium text-text-primary">{step?.message}</Text>
          <Text className="text-sm text-text-secondary">Stack visualization will be added in a future update.</Text>
        </div>
      )}
      renderSummary={() => <Text className="text-sm text-text-secondary">Extension point for stack visualization.</Text>}
    />
  );
}

export default StackVisualizer;
