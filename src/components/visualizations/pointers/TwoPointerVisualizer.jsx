import { useState } from "react";
import VisualizationFrame from "../core/VisualizationFrame";
import { buildTwoPointerSteps } from "../core/stepGenerators";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";

function TwoPointerVisualizer({ values = [], target = null }) {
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
    for (let i = 1; i < numbers.length; i++) {
      if (numbers[i] < numbers[i - 1]) {
        return { valid: false, message: "Two Pointer requires a sorted array." };
      }
    }
    return { valid: true, data: { values: numbers } };
  };

  const handleValuesSubmit = (data) => {
    setCustomValues(data.values);
  };

  const handleTargetSubmit = (targetInput) => {
    const num = Number(targetInput);
    if (!Number.isFinite(num)) {
      return;
    }
    setCustomTarget(num);
  };

  const steps = buildTwoPointerSteps(activeValues, Number(activeTarget));

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. 1, 2, 3, 4, 5"
        validate={validateInput}
        label="Array"
        helperText="Enter comma-separated integers. Array must be sorted for two pointer."
      />
      <CustomInputPanel
        onSubmit={handleTargetSubmit}
        placeholder="e.g. 6"
        label="Target Sum"
        helperText="Enter the target sum for the pair."
      />
      <VisualizationFrame
        title="Two Pointer"
        description="Move the left and right pointers toward the middle until a match is found."
        steps={steps}
        initialState={{ values: activeValues, target: activeTarget }}
        renderStep={(step) => (
          <div className="space-y-3">
            <Text className="font-medium text-text-primary">{step?.message}</Text>
            <div className="flex flex-wrap gap-2">
              {activeValues.map((value, index) => {
                const isActive = index === step?.left || index === step?.right;
                return (
                  <div key={`${value}-${index}`} className={`rounded-xl border px-3 py-2 ${isActive ? "border-primary-400 bg-primary-500/15 text-primary-200" : "border-border-default bg-bg-base text-text-muted"}`}>
                    {value}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        renderSummary={() => <Text className="text-sm text-text-secondary">The pointers converge from both ends until the target condition is met.</Text>}
      />
    </div>
  );
}

export default TwoPointerVisualizer;
