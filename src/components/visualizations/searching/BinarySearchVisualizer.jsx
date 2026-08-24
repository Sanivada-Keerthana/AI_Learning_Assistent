import { useState } from "react";
import VisualizationFrame from "../core/VisualizationFrame";
import { buildBinarySearchSteps } from "../core/stepGenerators";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";

function BinarySearchVisualizer({ values = [], target = null }) {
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
        return { valid: false, message: "Binary Search requires a sorted array." };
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

  const steps = buildBinarySearchSteps(activeValues, Number(activeTarget));

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. 2, 5, 8, 11, 15, 20"
        validate={validateInput}
        label="Array"
        helperText="Enter comma-separated integers. Array must be sorted for binary search."
      />
      <CustomInputPanel
        onSubmit={handleTargetSubmit}
        placeholder="e.g. 15"
        label="Target"
        helperText="Enter the target value to search for."
      />
      <VisualizationFrame
        title="Binary Search"
        description="Follow the search window as it narrows to the target."
        steps={steps}
        initialState={{ values: activeValues, target: activeTarget }}
        renderStep={(step) => (
          <div className="space-y-3">
            <Text className="font-medium text-text-primary">{step?.message}</Text>
            <div className="flex flex-wrap gap-2">
              {activeValues.map((value, index) => {
                const isActive = index === step?.mid;
                const isInRange = index >= (step?.low ?? 0) && index <= (step?.high ?? activeValues.length - 1);
                return (
                  <div key={`${value}-${index}`} className={`rounded-xl border px-3 py-2 ${isActive ? "border-primary-400 bg-primary-500/15 text-primary-200" : isInRange ? "border-border-strong bg-bg-muted text-text-primary" : "border-border-default bg-bg-base text-text-muted"}`}>
                    {value}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-text-secondary">
              <Text>Low: {step?.low ?? 0}</Text>
              <Text>Mid: {step?.mid ?? "-"}</Text>
              <Text>High: {step?.high ?? activeValues.length - 1}</Text>
            </div>
          </div>
        )}
        renderSummary={() => <Text className="text-sm text-text-secondary">Use the controls to step through the search window.</Text>}
      />
    </div>
  );
}

export default BinarySearchVisualizer;
