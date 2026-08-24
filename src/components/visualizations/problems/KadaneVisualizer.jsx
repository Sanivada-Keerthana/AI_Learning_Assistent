import { useState } from "react";

import VisualizationFrame from "../core/VisualizationFrame";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";
import Button from "../../ui/Button";
import Loader from "../../ui/Loader";

import arrayLearningService from "../../../services/arrayLearningService";

function KadaneVisualizer({ values = [-2, 1, -3, 4, -1, 2, 1, -5, 4] }) {
  const [customValues, setCustomValues] = useState(null);
  const [serverSteps, setServerSteps] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeValues = customValues !== null ? customValues : values;

  const validateInput = (input) => {
    const parts = input.split(",").map((item) => item.trim()).filter(Boolean);
    if (!parts.length) {
      return { valid: false, message: "Please enter at least one number." };
    }
    const numbers = parts.map(Number);
    if (numbers.some((num) => !Number.isFinite(num))) {
      return { valid: false, message: "All values must be valid numbers." };
    }
    return { valid: true, data: { values: numbers } };
  };

  const handleValuesSubmit = (data) => {
    setCustomValues(data.values);
  };

  const handleVisualize = async () => {
    setLoading(true);
    try {
      const result = await arrayLearningService.visualizeMaximumSubarray(
        activeValues
      );
      setServerSteps(result.steps);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const steps = serverSteps || [];

  const getStepState = (step) => step?.state || {};

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. -2, 1, -3, 4, -1, 2, 1, -5, 4"
        validate={validateInput}
        label="Array"
        helperText="Enter comma-separated integers (can be negative)."
      />

      <Button size="sm" onClick={handleVisualize} loading={loading}>
        Visualize with Kadane's Algorithm
      </Button>

      {loading && <Loader label="Generating steps..." />}

      {steps.length > 0 && (
        <>
          <VisualizationFrame
            title="Maximum Subarray (Kadane's Algorithm)"
            description="Track the maximum subarray sum ending at each position."
            steps={steps}
            initialState={{ values: activeValues }}
            renderStep={(step) => {
              const s = getStepState(step);
              const currentRange = s.currentRange || [];
              const bestRange = s.bestRange || [];

              return (
                <div className="space-y-3">
                  <Text className="font-medium text-text-primary">{step?.message}</Text>

                  <div className="flex flex-wrap gap-2">
                    {activeValues.map((value, index) => {
                      let bgClass = "border-border-default bg-bg-base text-text-muted";

                      if (index === step?.index) {
                        bgClass = "border-primary-400 bg-primary-500/15 text-primary-200";
                      } else if (index >= currentRange[0] && index <= currentRange[1]) {
                        bgClass = "border-yellow-400 bg-yellow-500/10 text-yellow-200";
                      } else if (index >= bestRange[0] && index <= bestRange[1]) {
                        bgClass = "border-green-400 bg-green-500/10 text-green-200";
                      }

                      return (
                        <div
                          key={`${value}-${index}`}
                          className={`rounded-xl border px-3 py-2 ${bgClass}`}
                        >
                          <div className="text-xs text-text-muted">{index}</div>
                          <div>{value}</div>
                        </div>
                      );
                    })}
                  </div>

                  {s.currentSum !== undefined && (
                    <div className="mt-2 rounded-xl border border-border-default bg-bg-muted/60 p-3">
                      <Text className="text-sm text-text-secondary">
                        Max so far: {s.maxSum}, Current: {s.currentSum}
                      </Text>
                    </div>
                  )}
                </div>
              );
            }}
            renderSummary={() => (
              <Text className="text-sm text-text-secondary">
                Kadane's algorithm keeps the maximum sum ending at each position and the global maximum seen so far.
              </Text>
            )}
          />
        </>
      )}
    </div>
  );
}

export default KadaneVisualizer;
