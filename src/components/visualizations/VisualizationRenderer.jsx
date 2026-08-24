import { useMemo } from "react";

import ArrayVisualizer from "./arrays/ArrayVisualizer";
import BinarySearchVisualizer from "./searching/BinarySearchVisualizer";
import TwoPointerVisualizer from "./pointers/TwoPointerVisualizer";
import SlidingWindowVisualizer from "./arrays/SlidingWindowVisualizer";


function VisualizationRenderer({
    type = "array",
    data = {},
    className,
}) {
    const values = useMemo(() => {
        if (Array.isArray(data.values)) {
            return data.values.filter((value) =>
                Number.isFinite(Number(value))
            );
        }

        return [];
    }, [data.values]);


    const target = useMemo(() => {
        const numeric = Number(data.target);

        return Number.isFinite(numeric)
            ? numeric
            : null;
    }, [data.target]);


    const renderVisualization = () => {
        switch (type) {

            case "binary_search":
                return (
                    <BinarySearchVisualizer
                        values={values}
                        target={target}
                    />
                );

            case "two_pointer":
                return (
                    <TwoPointerVisualizer
                        values={values}
                        target={target}
                    />
                );

            case "sliding_window":
                return (
                    <SlidingWindowVisualizer
                        values={values}
                        target={target}
                    />
                );

            case "array":
            default:
                return (
                    <ArrayVisualizer
                        values={values}
                    />
                );
        }
    };


    return (
        <div className={className}>
            {renderVisualization()}
        </div>
    );
}


export default VisualizationRenderer;