import { useState } from "react";
import { LuPlay } from "react-icons/lu";

import Button from "../../ui/Button";

function CustomInputPanel({
    onSubmit,
    placeholder,
    validate,
    label,
    helperText,
}) {
    const [input, setInput] = useState("");
    const [error, setError] = useState("");

    // ------------------------------------------
    // Input change
    // ------------------------------------------

    const handleChange = (event) => {
        setInput(event.target.value);

        // Clear previous error while typing
        if (error) {
            setError("");
        }
    };

    // ------------------------------------------
    // Submit input
    // ------------------------------------------

    const handleSubmit = (event) => {
        event.preventDefault();

        const trimmedInput = input.trim();

        // Empty input
        if (!trimmedInput) {
            setError("Please enter a value.");
            return;
        }

        // Validate input
        if (validate) {
            const validation = validate(trimmedInput);

            if (!validation.valid) {
                setError(
                    validation.message || "Invalid input."
                );
                return;
            }

            // Clear error
            setError("");

            // IMPORTANT:
            // Send validation.data instead of raw input
            onSubmit(validation.data);

            return;
        }

        // If no validator was supplied
        setError("");

        onSubmit(trimmedInput);
    };

    // ------------------------------------------
    // Render
    // ------------------------------------------

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-3"
        >
            {/* Label */}

            <div>
                <p className="text-sm font-medium text-text-primary">
                    {label || "Custom Input"}
                </p>

                {helperText && (
                    <p className="mt-1 text-xs text-text-muted">
                        {helperText}
                    </p>
                )}
            </div>

            {/* Input + Button */}

            <div className="flex gap-3">

                <input
                    type="text"
                    value={input}
                    onChange={handleChange}
                    placeholder={
                        placeholder || "Enter values..."
                    }
                    className="flex-1 rounded-xl border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400/20"
                    autoComplete="off"
                />

                <Button
                    type="submit"
                    size="sm"
                    leftIcon={
                        <LuPlay
                            className="size-4"
                            aria-hidden="true"
                        />
                    }
                >
                    Visualize
                </Button>

            </div>

            {/* Error */}

            {error && (
                <p
                    className="text-xs text-red-400"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </form>
    );
}

export default CustomInputPanel;