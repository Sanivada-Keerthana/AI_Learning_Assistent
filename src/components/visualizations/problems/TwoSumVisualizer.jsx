import { useState } from "react";

import VisualizationFrame from "../core/VisualizationFrame";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";
import Button from "../../ui/Button";
import Loader from "../../ui/Loader";

import arrayLearningService from "../../../services/arrayLearningService";

function TwoSumVisualizer({ values = [2, 7, 11, 15], target = 9 }) {
  const [customValues, setCustomValues] = useState(null);
  const [customTarget, setCustomTarget] = useState(null);
  const [serverSteps, setServerSteps] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeValues = customValues !== null ? customValues : values;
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

  const handleVisualize = async () => {
    setLoading(true);
    try {
      const result = await arrayLearningService.visualizeTwoSum(
        activeValues,
        Number(activeTarget)
      );
      setServerSteps(result.steps);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const steps = serverSteps || [];

  const getMatchIndices = (step) => {
    if (step?.type === "found") {
      return [step.complementIndex, step.index].filter((i) => i !== undefined && i >= 0);
    }
    if (step?.state?.result && Array.isArray(step.state.result)) {
      return step.state.result;
    }
    return [];
  };

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. 2, 7, 11, 15"
        validate={validateInput}
        label="Array"
        helperText="Enter comma-separated integers."
      />
      <CustomInputPanel
        onSubmit={handleTargetSubmit}
        placeholder={`e.g. ${activeTarget}`}
        label="Target Sum"
        helperText="Enter the target sum."
      />

      <Button size="sm" onClick={handleVisualize} loading={loading}>
        Visualize with Hash Map
      </Button>

      {loading && <Loader label="Generating steps..." />}

      {steps.length > 0 && (
        <VisualizationFrame
          title="Two Sum"
          description="Use a hash map to find two indices whose values sum to the target."
          steps={steps}
          initialState={{ values: activeValues, target: activeTarget }}
          renderStep={(step) => {
            const matchIndices = getMatchIndices(step);
            const seen = step?.state?.seen || {};

            return (
              <div className="space-y-3">
                <Text className="font-medium text-text-primary">{step?.message}</Text>

                <div className="flex flex-wrap gap-2">
                  {activeValues.map((value, index) => {
                    let bgClass = "border-border-default bg-bg-base text-text-muted";

                    if (matchIndices.includes(index)) {
                      bgClass = "border-green-400 bg-green-500/10 text-green-200";
                    } else if (index === step?.index) {
                      bgClass = "border-primary-400 bg-primary-500/15 text-primary-200";
                    } else if (step?.type === "store") {
                      const storedIndex = seen[value];
                      if (storedIndex === index && step?.index !== index) {
                        bgClass = "border-yellow-400 bg-yellow-500/10 text-yellow-200";
                      }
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

                {step?.state?.seen && (
                  <div className="mt-3 rounded-xl border border-border-default bg-bg-muted/60 p-3">
                    <Text className="text-sm text-text-secondary">
                      Hash Map: {JSON.stringify(step.state.seen)}
                    </Text>
                  </div>
                )}
              </div>
            );
          }}
          renderSummary={() => (
            <Text className="text-sm text-text-secondary">
              The hash map stores previously seen values so each element is checked against its complement in O(1).
            </Text>
          )}
        />
      )}
    </div>
  );
}

export default TwoSumVisualizer;
