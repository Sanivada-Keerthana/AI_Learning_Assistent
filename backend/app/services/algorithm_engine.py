"""Deterministic algorithm step generators for array problems.

These generators compute visualization steps, dry-run tables, and expected
results purely from application logic — NEVER from Gemini.
"""
from typing import Any


# ============================================================
# Array basic operations
# ============================================================

def build_access_steps(values: list[int], index: int) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    safe_index = index if 0 <= index < len(values) else None
    value = values[safe_index] if safe_index is not None else None
    steps.append({
        "type": "access",
        "index": index,
        "value": value,
        "message": f"Access index {index}. Value is {value}." if value is not None else f"Index {index} is out of bounds.",
        "state": {"currentIndex": index, "currentValue": value},
    })
    return steps


def build_traversal_steps(values: list[int]) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    for i, val in enumerate(values):
        steps.append({
            "type": "visit",
            "index": i,
            "value": val,
            "message": f"Visit index {i}: value = {val}.",
            "state": {"currentIndex": i, "visitedUpTo": i},
        })
    if not steps:
        steps.append({"type": "visit", "index": 0, "value": None, "message": "Array is empty.", "state": {}})
    return steps


def build_linear_search_steps(values: list[int], target: int) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    for i, val in enumerate(values):
        match = val == target
        steps.append({
            "type": "compare" if not match else "found",
            "index": i,
            "value": val,
            "target": target,
            "message": f"Compare {val} with {target} → {'match!' if match else 'no match.'}",
            "state": {"currentIndex": i, "target": target, "found": match},
        })
        if match:
            steps.append({
                "type": "found",
                "index": i,
                "value": val,
                "message": f"Found {target} at index {i}.",
                "state": {"currentIndex": i, "target": target, "foundIndex": i},
            })
            return steps
    steps.append({
        "type": "not-found",
        "index": -1,
        "value": None,
        "message": f"Target {target} not found in the array.",
        "state": {"currentIndex": -1, "target": target, "foundIndex": -1},
    })
    return steps


def build_reverse_steps(values: list[int]) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    arr = list(values)
    left = 0
    right = len(arr) - 1
    steps.append({
        "type": "init",
        "message": f"Initialize left=0, right={right}. Swapping symmetric elements.",
        "state": {"left": left, "right": right, "array": list(arr), "swapping": None},
    })
    while left < right:
        arr[left], arr[right] = arr[right], arr[left]
        steps.append({
            "type": "swap",
            "left": left,
            "right": right,
            "oldLeft": values[left],
            "oldRight": values[right],
            "message": f"Swap index {left} ({values[left]}) with index {right} ({values[right]}).",
            "state": {"left": left, "right": right, "array": list(arr), "swapping": [left, right]},
        })
        left += 1
        right -= 1
    steps.append({
        "type": "result",
        "message": f"Reversed array: {arr}.",
        "state": {"array": arr},
    })
    return steps


def build_max_steps(values: list[int]) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    if not values:
        steps.append({"type": "init", "message": "Array is empty.", "state": {}})
        return steps
    current_max = values[0]
    steps.append({
        "type": "init",
        "message": f"Initialize max = {current_max} (first element).",
        "state": {"currentIndex": 0, "currentMax": current_max},
    })
    for i in range(1, len(values)):
        if values[i] > current_max:
            current_max = values[i]
            steps.append({
                "type": "update-max",
                "index": i,
                "value": values[i],
                "message": f"New max found: {values[i]} > {current_max}. Update max to {current_max}.",
                "state": {"currentIndex": i, "currentMax": current_max},
            })
        else:
            steps.append({
                "type": "compare",
                "index": i,
                "value": values[i],
                "message": f"{values[i]} <= current max {current_max}. Max stays at {current_max}.",
                "state": {"currentIndex": i, "currentMax": current_max},
            })
    steps.append({
        "type": "result",
        "message": f"Final maximum is {current_max}.",
        "state": {"currentMax": current_max},
    })
    return steps


def build_min_steps(values: list[int]) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    if not values:
        steps.append({"type": "init", "message": "Array is empty.", "state": {}})
        return steps
    current_min = values[0]
    steps.append({
        "type": "init",
        "message": f"Initialize min = {current_min} (first element).",
        "state": {"currentIndex": 0, "currentMin": current_min},
    })
    for i in range(1, len(values)):
        if values[i] < current_min:
            current_min = values[i]
            steps.append({
                "type": "update-min",
                "index": i,
                "value": values[i],
                "message": f"New min found: {values[i]} < previous min. Update min to {current_min}.",
                "state": {"currentIndex": i, "currentMin": current_min},
            })
        else:
            steps.append({
                "type": "compare",
                "index": i,
                "value": values[i],
                "message": f"{values[i]} >= current min {current_min}. Min stays at {current_min}.",
                "state": {"currentIndex": i, "currentMin": current_min},
            })
    steps.append({
        "type": "result",
        "message": f"Final minimum is {current_min}.",
        "state": {"currentMin": current_min},
    })
    return steps


def build_update_steps(values: list[int], index: int, new_value: int) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    arr = list(values)
    old_value = arr[index] if 0 <= index < len(arr) else None
    steps.append({
        "type": "init",
        "message": f"Initial array: {arr}.",
        "state": {"array": list(arr)},
    })
    steps.append({
        "type": "update",
        "index": index,
        "oldValue": old_value,
        "newValue": new_value,
        "message": f"Set arr[{index}] = {new_value} (was {old_value}).",
        "state": {"array": list(arr), "currentIndex": index, "newValue": new_value},
    })
    arr[index] = new_value
    steps.append({
        "type": "result",
        "message": f"Updated array: {arr}.",
        "state": {"array": arr},
    })
    return steps


# ============================================================
# Two Sum — HashMap approach (deterministic)
# ============================================================

def build_two_sum_steps(values: list[int], target: int) -> dict[str, Any]:
    arr = list(values)
    steps: list[dict[str, Any]] = []
    seen: dict[int, int] = {}
    found: list[int] = []

    steps.append({
        "type": "init",
        "message": f"Initialize empty hash map. Target = {target}. Array = {arr}.",
        "state": {"array": list(arr), "target": target, "index": 0, "seen": {}, "result": None, "found": False},
    })

    for i, val in enumerate(arr):
        complement = target - val
        if complement in seen:
            found = [seen[complement], i]
            steps.append({
                "type": "found",
                "index": i,
                "value": val,
                "complement": complement,
                "complementIndex": seen[complement],
                "message": f"arr[{i}] = {val}. Complement = {complement}. Already seen at index {seen[complement]}. "
                           f"Pair found: [{seen[complement]}, {i}].",
                "state": {
                    "array": list(arr),
                    "target": target,
                    "index": i,
                    "seen": dict(seen),
                    "result": list(found),
                    "found": True,
                },
            })
            return {"type": "two_sum", "steps": steps, "result": found, "found": True}
        seen[val] = i
        steps.append({
            "type": "store",
            "index": i,
            "value": val,
            "complement": complement,
            "message": f"arr[{i}] = {val}. Complement = {complement}. Not in map. Store {val} → index {i}.",
            "state": {
                "array": list(arr),
                "target": target,
                "index": i,
                "seen": dict(seen),
                "result": None,
                "found": False,
            },
        })

    steps.append({
        "type": "not-found",
        "message": "No pair found that sums to the target.",
        "state": {"array": list(arr), "target": target, "index": len(arr), "seen": dict(seen), "result": None, "found": False},
    })
    return {"type": "two_sum", "steps": steps, "result": None, "found": False}


# ============================================================
# Maximum Subarray — Kadane's Algorithm (deterministic)
# ============================================================

def build_kadane_steps(values: list[int]) -> dict[str, Any]:
    arr = list(values)
    steps: list[dict[str, Any]] = []
    if not arr:
        steps.append({"type": "empty", "message": "Array is empty.", "state": {}})
        return {"type": "kadane", "steps": steps, "result": None, "maxSum": 0, "bestRange": None}

    current_sum = arr[0]
    max_sum = arr[0]
    current_start = 0
    best_start = 0
    best_end = 0

    steps.append({
        "type": "init",
        "index": 0,
        "value": arr[0],
        "message": f"Initialize: current_sum = {current_sum}, max_sum = {max_sum}.",
        "state": {
            "value": arr[0],
            "index": 0,
            "currentSum": current_sum,
            "maxSum": max_sum,
            "currentRange": [0, 0],
            "bestRange": [best_start, best_end],
        },
    })

    for i in range(1, len(arr)):
        val = arr[i]
        if current_sum + val < val:
            current_sum = val
            current_start = i
            action = "restart"
            msg = f"arr[{i}] = {val}. current_sum + {val} = {current_sum - val} < {val}. Restart subarray at index {i}."
        else:
            current_sum += val
            action = "extend"
            msg = f"arr[{i}] = {val}. current_sum + {val} = {current_sum}. Extend subarray."

        if current_sum > max_sum:
            max_sum = current_sum
            best_start = current_start
            best_end = i
            action_detail = f" New max_sum = {max_sum}."
        else:
            action_detail = f" max_sum stays at {max_sum}."

        steps.append({
            "type": action,
            "index": i,
            "value": val,
            "message": msg + action_detail,
            "state": {
                "value": val,
                "index": i,
                "currentSum": current_sum,
                "maxSum": max_sum,
                "currentRange": [current_start, i],
                "bestRange": [best_start, best_end],
            },
        })

    best_subarray = arr[best_start:best_end + 1]
    steps.append({
        "type": "result",
        "message": f"Max sum = {max_sum}. Subarray = [{best_start},{best_end}] = {best_subarray}.",
        "state": {
            "maxSum": max_sum,
            "bestRange": [best_start, best_end],
            "bestSubarray": list(best_subarray),
        },
    })

    return {
        "type": "kadane",
        "steps": steps,
        "result": list(best_subarray),
        "maxSum": max_sum,
        "bestRange": [best_start, best_end],
    }


# ============================================================
# Trapping Rain Water (deterministic)
# ============================================================

def build_rain_water_steps(values: list[int]) -> dict[str, Any]:
    heights = list(values)
    n = len(heights)
    steps: list[dict[str, Any]] = []

    if not heights:
        steps.append({"type": "empty", "message": "Array is empty.", "state": {}})
        return {"type": "rain_water", "steps": steps, "totalWater": 0, "waterAtEachIndex": []}

    left_max = [0] * n
    right_max = [0] * n

    left_max[0] = heights[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], heights[i])

    right_max[n - 1] = heights[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], heights[i])

    total_water = 0
    water_at_index = [0] * n

    steps.append({
        "type": "init",
        "message": f"Heights = {heights}. {n} bars.",
        "state": {
            "heights": list(heights),
            "leftMax": list(left_max),
            "rightMax": list(right_max),
            "left": 0,
            "right": 0,
            "water": 0,
            "totalWater": 0,
            "waterAtEachIndex": [0] * n,
            "currentBar": None,
        },
    })

    for i in range(n):
        water_level = min(left_max[i], right_max[i])
        water = water_level - heights[i]
        if water > 0:
            total_water += water
            water_at_index[i] = water
            steps.append({
                "type": "water",
                "index": i,
                "barHeight": heights[i],
                "leftMax": left_max[i],
                "rightMax": right_max[i],
                "waterLevel": water_level,
                "water": water,
                "message": (
                    f"Index {i}: height={heights[i]}. "
                    f"left_max={left_max[i]}, right_max={right_max[i]}. "
                    f"Water level = min({left_max[i]}, {right_max[i]}) = {water_level}. "
                    f"Water at index {i} = {water_level} - {heights[i]} = {water}. "
                    f"Running total = {total_water}."
                ),
                "state": {
                    "heights": list(heights),
                    "leftMax": list(left_max),
                    "rightMax": list(right_max),
                    "left": 0,
                    "right": 0,
                    "water": water,
                    "totalWater": total_water,
                    "waterAtEachIndex": list(water_at_index),
                    "currentBar": i,
                },
            })
        else:
            steps.append({
                "type": "no-water",
                "index": i,
                "barHeight": heights[i],
                "leftMax": left_max[i],
                "rightMax": right_max[i],
                "water": 0,
                "message": (
                    f"Index {i}: height={heights[i]}. "
                    f"left_max={left_max[i]}, right_max={right_max[i]}. "
                    f"Water level = min({left_max[i]}, {right_max[i]}) = {water_level}. "
                    f"No water trapped (water level <= bar height)."
                ),
                "state": {
                    "heights": list(heights),
                    "leftMax": list(left_max),
                    "rightMax": list(right_max),
                    "left": 0,
                    "right": 0,
                    "water": 0,
                    "totalWater": total_water,
                    "waterAtEachIndex": list(water_at_index),
                    "currentBar": i,
                },
            })

    steps.append({
        "type": "result",
        "message": f"Total trapped water = {total_water}.",
        "state": {
            "totalWater": total_water,
            "waterAtEachIndex": list(water_at_index),
        },
    })

    return {
        "type": "rain_water",
        "steps": steps,
        "totalWater": total_water,
        "waterAtEachIndex": list(water_at_index),
    }


# ============================================================
# Dry-run table for Kadane
# ============================================================

def build_kadane_dry_run_table(values: list[int]) -> list[dict[str, Any]]:
    arr = list(values)
    rows: list[dict[str, Any]] = []
    if not arr:
        return rows

    current_sum = arr[0]
    max_sum = arr[0]

    rows.append({
        "i": 0,
        "value": arr[0],
        "currentSum": current_sum,
        "maxSum": max_sum,
    })

    for i in range(1, len(arr)):
        val = arr[i]
        new_sum = max(val, current_sum + val)
        max_sum = max(max_sum, new_sum)
        rows.append({
            "i": i,
            "value": val,
            "currentSum": new_sum,
            "maxSum": max_sum,
        })
        current_sum = new_sum

    return rows
