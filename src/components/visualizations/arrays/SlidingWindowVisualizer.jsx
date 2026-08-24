import { useState } from "react";
import VisualizationFrame from "../core/VisualizationFrame";
import { buildSlidingWindowSteps } from "../core/stepGenerators";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";

function SlidingWindowVisualizer({ values = [], target = null }) {
  const [customValues, setCustomValues] = useState(null);
  const [customTarget, setCustomTarget] = useState(null);

  const activeValues = customValues || values;
  const activeTarget = customTarget !== null ? customTarget : target;

  const validateInput = (input) => {
    const parts = input.split(",").map((item) => item.trim()).filter(Boolean);
    if (!parts.length) {
      return { valid: false, message: "Please enter at least one number." };
    }
    const numbers = parts.map(Number);
    if (numbers.some((num) => !Number.isFinite(num))) {
      return { valid: false, message: "All values must be valid numbers." };
    }
    if (numbers.some((num) => num < 0)) {
      return { valid: false, message: "Sliding window for this phase requires positive integers." };
    }
    return { valid: true, data: { values: numbers } };
  };

  const handleValuesSubmit = (data) => {
    setCustomValues(data.values);
  };

  const handleTargetSubmit = (targetInput) => {
    const num = Number(targetInput);
    if (!Number.isFinite(num) || num <= 0) {
      return;
    }
    setCustomTarget(num);
  };

  const steps = buildSlidingWindowSteps(activeValues, Number(activeTarget));

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. 2, 3, 1, 2, 4, 3"
        validate={validateInput}
        label="Array"
        helperText="Enter comma-separated positive integers."
      />
      <CustomInputPanel
        onSubmit={handleTargetSubmit}
        placeholder="e.g. 5"
        label="Target Sum"
        helperText="Enter a positive target sum."
      />
      <VisualizationFrame
        title="Sliding Window"
        description="Slide the window to keep the sum under the given target."
        steps={steps}
        initialState={{ values: activeValues, target: activeTarget }}
        renderStep={(step) => (
          <div className="space-y-3">
            <Text className="font-medium text-text-primary">{step?.message}</Text>
            <div className="flex flex-wrap gap-2">
              {activeValues.map((value, index) => {
                const inWindow = index >= (step?.left ?? 0) && index <= (step?.right ?? -1);
                return (
                  <div key={`${value}-${index}`} className={`rounded-xl border px-3 py-2 ${inWindow ? "border-primary-400 bg-primary-500/15 text-primary-200" : "border-border-default bg-bg-base text-text-muted"}`}>
                    {value}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        renderSummary={() => <Text className="text-sm text-text-secondary">The window moves as the sum crosses the target threshold.</Text>}
      />
    </div>
  );
}

export default SlidingWindowVisualizer;
