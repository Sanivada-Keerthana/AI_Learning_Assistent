import { useMemo, useState } from "react";

import VisualizationFrame from "../core/VisualizationFrame";
import { buildArraySteps } from "../core/stepGenerators";
import CustomInputPanel from "../core/CustomInputPanel";

function ArrayVisualizer({ values = [] }) {
    const [customValues, setCustomValues] = useState(null);

    // Use custom values after the user submits them.
    // Do not use `customValues || values` because [] is truthy
    // but null is a better explicit "not submitted yet" state.
    const activeValues =
        customValues !== null ? customValues : values;

    // ------------------------------------------
    // Validate custom array input
    // ------------------------------------------

    const validateInput = (input) => {
        const parts = input
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        if (!parts.length) {
            return {
                valid: false,
                message: "Please enter at least one number.",
            };
        }

        const numbers = parts.map(Number);

        if (numbers.some((num) => !Number.isFinite(num))) {
            return {
                valid: false,
                message: "All values must be valid numbers.",
            };
        }

        return {
            valid: true,
            data: {
                values: numbers,
            },
        };
    };

    // ------------------------------------------
    // Receive validated data from CustomInputPanel
    // ------------------------------------------

    const handleSubmit = (data) => {
        if (!data?.values) {
            return;
        }

        setCustomValues(data.values);
    };

    // ------------------------------------------
    // Generate visualization steps
    // ------------------------------------------

    const steps = useMemo(() => {
        return buildArraySteps(activeValues);
    }, [activeValues]);

    return (
        <div className="space-y-6">

            {/* =====================================
                CUSTOM INPUT
            ====================================== */}

            <CustomInputPanel
                label="Custom Array Input"
                helperText="Enter numbers separated by commas."
                placeholder="Example: 10, 20, 30, 40, 50"
                validate={validateInput}
                onSubmit={handleSubmit}
            />

            {/* =====================================
                VISUALIZATION
            ====================================== */}

            <VisualizationFrame
                title="Array Walkthrough"
                description="Step through the array as each element is inspected."
                steps={steps}
                initialState={{
                    values: activeValues,
                }}
                renderStep={(step) => (
                    <div className="space-y-4">

                        {/* Step message */}

                        {step?.message && (
                            <p className="text-sm text-text-secondary">
                                {step.message}
                            </p>
                        )}

                        {/* Array visualization */}

                        <div className="flex flex-wrap gap-2">

                            {activeValues.map((value, index) => {
                                const isCurrent =
                                    index === step?.index;

                                const isVisited =
                                    step &&
                                    typeof step.index === "number" &&
                                    index < step.index;

                                return (
                                    <div
                                        key={`${value}-${index}`}
                                        className={`rounded-xl border px-3 py-2 ${
                                            isCurrent
                                                ? "border-primary-400 bg-primary-500/15 text-primary-200"
                                                : isVisited
                                                ? "border-border-strong bg-bg-muted text-text-primary"
                                                : "border-border-default bg-bg-base text-text-muted"
                                        }`}
                                    >
                                        {value}
                                    </div>
                                );
                            })}

                        </div>
                    </div>
                )}
                renderSummary={() =>
                    "Each step highlights the current element under inspection."
                }
            />

        </div>
    );
}

export default ArrayVisualizer;