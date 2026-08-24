import { useState } from "react";

import VisualizationFrame from "../core/VisualizationFrame";
import CustomInputPanel from "../core/CustomInputPanel";
import { Text } from "../../ui/Typography";
import Button from "../../ui/Button";
import Loader from "../../ui/Loader";

import arrayLearningService from "../../../services/arrayLearningService";

function RainWaterVisualizer({ values = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }) {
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
    if (numbers.some((num) => num < 0)) {
      return { valid: false, message: "All heights must be non-negative." };
    }
    return { valid: true, data: { values: numbers } };
  };

  const handleValuesSubmit = (data) => {
    setCustomValues(data.values);
  };

  const handleVisualize = async () => {
    setLoading(true);
    try {
      const result = await arrayLearningService.visualizeRainWater(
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
  const maxHeight = activeValues.length ? Math.max(...activeValues) : 0;

  const renderBars = (step) => {
    const s = step?.state || {};
    const currentHeights = s.heights || activeValues;
    const waterAtEach = s.waterAtEachIndex || [];
    const currentIndex = step?.index;

    return (
      <div className="flex items-end gap-1">
        {currentHeights.map((height, index) => {
          const isCurrent = index === currentIndex;
          const barHeightRatio = height / Math.max(maxHeight, 1);
          const waterHeight = waterAtEach[index] || 0;
          const waterRatio = waterHeight / Math.max(maxHeight, 1);

          let borderColor = "border-border-default";

          if (isCurrent) {
            borderColor = "border-primary-400";
          }

          return (
            <div key={index} className="flex flex-col items-center">
              <div className="relative flex h-32 w-8 items-end">
                <div
                  className={`rounded-t border ${borderColor} bg-primary-400 transition-all`}
                  style={{ height: `${barHeightRatio * 128}px` }}
                />
                {waterHeight > 0 && (
                  <div
                    className="absolute inset-x-0 rounded-t border border-blue-400 bg-blue-500/30"
                    style={{
                      bottom: `${barHeightRatio * 128}px`,
                      height: `${waterRatio * 128}px`,
                    }}
                  />
                )}
                {isCurrent && (
                  <span className="-top-5 absolute left-1/2 -translate-x-1/2 text-xs text-primary-300">
                    {"→"}
                  </span>
                )}
              </div>
              <span className="mt-1 text-xs text-text-muted">{height}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <CustomInputPanel
        onSubmit={handleValuesSubmit}
        placeholder="e.g. 0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1"
        validate={validateInput}
        label="Bar Heights"
        helperText="Enter comma-separated non-negative integers representing bar heights."
      />

      <Button size="sm" onClick={handleVisualize} loading={loading}>
        Visualize Trapping Rain Water
      </Button>

      {loading && <Loader label="Generating steps..." />}

      {steps.length > 0 && (
        <VisualizationFrame
          title="Trapping Rain Water"
          description="Compute trapped water using left and right max arrays."
          steps={steps}
          initialState={{ values: activeValues }}
          renderStep={(step) => (
            <div className="space-y-3">
              <Text className="font-medium text-text-primary">{step?.message}</Text>
              {renderBars(step)}
              {step?.state?.totalWater !== undefined && (
                <div className="mt-2 rounded-xl border border-border-default bg-bg-muted/60 p-3">
                  <Text className="text-sm text-text-secondary">
                    Total trapped water so far: {step.state.totalWater}
                  </Text>
                </div>
              )}
            </div>
          )}
          renderSummary={() => (
            <Text className="text-sm text-text-secondary">
              Water trapped at each position is min(left_max, right_max) - height. The total is the sum across all positions.
            </Text>
          )}
        />
      )}
    </div>
  );
}

export default RainWaterVisualizer;
