export const buildArraySteps = (values = []) => {
  const normalized = Array.isArray(values) ? values.filter((value) => Number.isFinite(Number(value))) : [];
  if (!normalized.length) {
    return [{ index: 0, value: null, action: "empty", message: "Array is empty." }];
  }
  return normalized.map((value, index) => ({
    index,
    value,
    action: "inspect",
    message: `Inspect element ${value} at index ${index}`,
  }));
};

export const buildBinarySearchSteps = (values = [], target = null) => {
  const normalized = Array.isArray(values) ? values.filter((value) => Number.isFinite(Number(value))) : [];
  if (!normalized.length) {
    return [{ low: 0, mid: 0, high: -1, current: null, target, action: "empty", message: "Array is empty. Binary search cannot proceed." }];
  }

  const numericTarget = Number(target);
  if (!Number.isFinite(numericTarget)) {
    return [{ low: 0, mid: 0, high: normalized.length - 1, current: normalized[0], target, action: "invalid-target", message: "Target is not a valid number." }];
  }

  const steps = [];
  let low = 0;
  let high = normalized.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const current = normalized[mid];
    steps.push({
      low,
      mid,
      high,
      current,
      target: numericTarget,
      action: current === numericTarget ? "found" : current < numericTarget ? "move-right" : "move-left",
      message: current === numericTarget ? `Found ${numericTarget} at index ${mid}` : current < numericTarget ? `Move right to search higher values` : `Move left to search lower values`,
    });

    if (current === numericTarget) {
      break;
    }

    if (current < numericTarget) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  if (!steps.some((step) => step.action === "found")) {
    steps.push({ low, mid: -1, high, current: null, target: numericTarget, action: "not-found", message: "Target not found in the array." });
  }

  return steps;
};

export const buildTwoPointerSteps = (values = [], target = null) => {
  const normalized = Array.isArray(values) ? values.filter((value) => Number.isFinite(Number(value))) : [];
  if (!normalized.length) {
    return [{ left: 0, right: -1, currentLeft: null, currentRight: null, action: "empty", message: "Array is empty." }];
  }

  const numericTarget = Number(target);
  if (!Number.isFinite(numericTarget)) {
    return [{ left: 0, right: normalized.length - 1, currentLeft: normalized[0], currentRight: normalized[normalized.length - 1], action: "invalid-target", message: "Target is not a valid number." }];
  }

  const steps = [];
  let left = 0;
  let right = normalized.length - 1;
  while (left < right) {
    steps.push({ left, right, currentLeft: normalized[left], currentRight: normalized[right], action: "compare", message: `Compare ${normalized[left]} and ${normalized[right]}, sum = ${normalized[left] + normalized[right]}` });
    if (numericTarget !== null && normalized[left] + normalized[right] === numericTarget) {
      steps.push({ left, right, currentLeft: normalized[left], currentRight: normalized[right], action: "found", message: `Found a pair summing to ${numericTarget}` });
      break;
    }
    if (numericTarget !== null && normalized[left] + normalized[right] < numericTarget) {
      left += 1;
    } else {
      right -= 1;
    }
  }
  if (!steps.some((step) => step.action === "found")) {
    steps.push({ left, right: left, currentLeft: normalized[left], currentRight: null, action: "not-found", message: "No pair found with the given target." });
  }
  return steps;
};

export const buildSlidingWindowSteps = (values = [], target = null) => {
  const normalized = Array.isArray(values) ? values.filter((value) => Number.isFinite(Number(value))) : [];
  if (!normalized.length) {
    return [{ left: 0, right: -1, sum: 0, action: "empty", message: "Array is empty." }];
  }

  const numericTarget = Number(target);
  if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
    return [{ left: 0, right: 0, sum: normalized[0], action: "invalid-target", message: "Target must be a positive number." }];
  }

  const steps = [];
  let left = 0;
  let sum = 0;
  for (let right = 0; right < normalized.length; right += 1) {
    sum += normalized[right];
    while (left <= right && sum > numericTarget) {
      sum -= normalized[left];
      left += 1;
    }
    steps.push({ left, right, sum, action: "window", message: `Window [${left}, ${right}] has sum ${sum}` });
  }
  return steps;
};
