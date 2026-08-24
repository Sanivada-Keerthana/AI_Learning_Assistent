"""Static, idempotent DSA curriculum seed data. No AI-generated content is used."""

ARRAY_ONLY = True

TOPIC_SPECS = [
    ("arrays", "Arrays", "Fundamentals", "Beginner", 35, [], "\U0001F522", "array"),
]

PROBLEM_TITLES = {
    "arrays": ["Two Sum", "Maximum Subarray", "Trapping Rain Water"],
}


def _slug(text: str) -> str:
    return "".join(char.lower() if char.isalnum() else "-" for char in text).strip("-").replace("--", "-")


def build_topics() -> list[dict]:
    return [
        {"id": slug, "slug": slug, "title": title, "category": category, "difficulty": difficulty,
         "estimated_time": minutes, "prerequisites": prerequisites, "tags": [slug, category.lower(), difficulty.lower()],
         "order": index, "icon": icon, "description": f"Learn the core {title.lower()} concepts, patterns, and interview techniques.",
         "visualization_type": visualization_type}
        for index, (slug, title, category, difficulty, minutes, prerequisites, icon, visualization_type) in enumerate(TOPIC_SPECS, start=1)
    ]


def build_learning_content() -> list[dict]:
    documents = []
    for slug, title, _, difficulty, _, _, _, visualization_type in TOPIC_SPECS:
        documents.append({
            "topic_id": slug, "definition": "An array is a collection of elements stored at contiguous memory locations, accessible by index.",
            "why_it_matters": "Arrays are the most fundamental data structure — they underpin almost every other structure and are used in 80% of interview problems.",
            "intuition": "Think of an array as a numbered row of boxes. You can jump directly to any box by its index in constant time.",
            "real_world_example": "A row of mailboxes — each has a unique number (index) and holds one item (value).",
            "explanation": f"This {difficulty.lower()} lesson builds the mental model of arrays, then applies it to progressively harder cases.",
            "examples": [
                "Trace [3, 1, 4, 1, 5] — access index 2 to get 4.",
                "Compare array indexing vs list traversal.",
            ],
            "algorithm": "Define the invariant, process each input element, and update the array state.",
            "pseudocode": "initialize array\nfor each item in array:\n    process item\nreturn result",
            "time_complexity": "Access O(1), Traversal O(n), Search O(n) linear / O(log n) binary.",
            "space_complexity": "O(1) for in-place operations; O(n) if you copy the array.",
            "common_mistakes": ["Array index out of bounds.", "Off-by-one in loop boundaries."],
            "interview_tips": ["State the brute-force baseline first.", "Consider two-pointer or sliding-window optimizations."],
            "related_problem_ids": ["two-sum", "maximum-subarray", "trapping-rain-water"],
            "visualization_type": visualization_type,
        })
    return documents


def _solutions(slug: str) -> list[dict]:
    """Return real, working solutions for each array problem per language."""
    code_map = {
        "two-sum": {
            "Python": '''def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []''',
            "Java": '''class Solution {
    public int[] twoSum(int[] nums, int target) {
        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[]{map.get(complement), i};
            }
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}''',
            "C++": '''#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) {
            return {seen[complement], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}''',
            "JavaScript": '''function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {
            return [seen.get(complement), i];
        }
        seen.set(nums[i], i);
    }
    return [];
}''',
        },
        "maximum-subarray": {
            "Python": '''def max_subarray(nums):
    current_sum = max_sum = nums[0]
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    return max_sum''',
            "Java": '''class Solution {
    public int maxSubArray(int[] nums) {
        int currentSum = nums[0];
        int maxSum = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currentSum = Math.max(nums[i], currentSum + nums[i]);
            maxSum = Math.max(maxSum, currentSum);
        }
        return maxSum;
    }
}''',
            "C++": '''#include <vector>
#include <algorithm>
using namespace std;

int maxSubArray(vector<int>& nums) {
    int currentSum = nums[0];
    int maxSum = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        currentSum = max(nums[i], currentSum + nums[i]);
        maxSum = max(maxSum, currentSum);
    }
    return maxSum;
}''',
            "JavaScript": '''function maxSubArray(nums) {
    let currentSum = nums[0];
    let maxSum = nums[0];
    for (let i = 1; i < nums.length; i++) {
        currentSum = Math.max(nums[i], currentSum + nums[i]);
        maxSum = Math.max(maxSum, currentSum);
    }
    return maxSum;
}''',
        },
        "trapping-rain-water": {
            "Python": '''def trap(height):
    if not height:
        return 0
    left = 0
    right = len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            left_max = max(left_max, height[left])
            water += left_max - height[left]
            left += 1
        else:
            right_max = max(right_max, height[right])
            water += right_max - height[right]
            right -= 1
    return water''',
            "Java": '''class Solution {
    public int trap(int[] height) {
        if (height.length == 0) return 0;
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0;
        int water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
}''',
            "C++": '''#include <vector>
#include <algorithm>
using namespace std;

int trap(vector<int>& height) {
    if (height.empty()) return 0;
    int left = 0, right = height.size() - 1;
    int leftMax = 0, rightMax = 0;
    int water = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            leftMax = max(leftMax, height[left]);
            water += leftMax - height[left];
            left++;
        } else {
            rightMax = max(rightMax, height[right]);
            water += rightMax - height[right];
            right--;
        }
    }
    return water;
}''',
            "JavaScript": '''function trap(height) {
    if (height.length === 0) return 0;
    let left = 0, right = height.length - 1;
    let leftMax = 0, rightMax = 0;
    let water = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            leftMax = Math.max(leftMax, height[left]);
            water += leftMax - height[left];
            left++;
        } else {
            rightMax = Math.max(rightMax, height[right]);
            water += rightMax - height[right];
            right--;
        }
    }
    return water;
}''',
        },
    }

    title = _slug_to_title(slug)
    solution_map = code_map.get(slug, {})
    return [
        {"language": "Python", "code": solution_map.get("Python", f"def solve(data):\n    pass")},
        {"language": "Java", "code": solution_map.get("Java", f"class Solution {{\n    public Object solve(Object data) {{ return null; }}\n}}")},
        {"language": "C++", "code": solution_map.get("C++", f"auto solve(auto data) {{ return data; }}")},
        {"language": "JavaScript", "code": solution_map.get("JavaScript", f"function solve(data) {{ return null; }}")},
    ]


def build_problems() -> list[dict]:
    topics = {slug: (title, category) for slug, title, category, *_ in TOPIC_SPECS}
    documents = []

    problem_data = {
        "two-sum": {
            "problem_statement": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
            "constraints": ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9", "Only one valid answer exists."],
            "examples": [{"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."}],
            "hints": ["Try a single pass with a hash map.", "Store complements as you iterate."],
            "thinking_process": "We need two indices whose values sum to target. A brute-force scan checks every pair, which is O(n^2). If we store each number's index in a map, we can check whether target - current exists in O(1) per element.",
            "brute_force": "Loop over every pair (i, j) and return the first pair whose sum equals target. This is O(n^2) time and O(1) extra space.",
            "optimal_approach": "Maintain a hash map that maps each number to its index. For each element, check whether its complement (target - nums[i]) is already in the map. If yes, return both indices; otherwise store the current number.",
            "algorithm": "Initialize an empty hash map. Iterate through the array. For each element, compute complement = target - nums[i]. If complement exists in the map, return [map[complement], i]. Otherwise store nums[i] -> i in the map.",
            "time_complexity": "O(n)",
            "space_complexity": "O(n)",
            "dry_run": ["Map is empty. i=0, nums[0]=2, complement=7. 7 not in map. Store 2->0.", "i=1, nums[1]=7, complement=2. 2 is in map at index 0. Return [0,1]."],
            "common_mistakes": ["Using the same element twice.", "Returning values instead of indices."],
            "interview_tips": ["Explain why a hash map gives O(n) time.", "Mention that the input guarantees one solution."],
            "visualization_data": {"type": "two_sum", "values": [2, 7, 11, 15], "target": 9},
        },
        "maximum-subarray": {
            "problem_statement": "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum, and return its sum.",
            "constraints": ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
            "examples": [{"input": "nums = [-2,1,-3,4,-1,2,1,-5,4]", "output": "6", "explanation": "The subarray [4,-1,2,1] has the largest sum = 6."}],
            "hints": ["Track current sum and global max simultaneously.", "Reset current sum when it goes negative."],
            "thinking_process": "For each position, the maximum subarray ending there is either the current element alone or the current element plus the max subarray ending at the previous position. We track both the current sum and the global maximum.",
            "brute_force": "Check every possible subarray and compute its sum. Keep track of the maximum. This is O(n^2).",
            "optimal_approach": "Use Kadane's algorithm: iterate once, maintaining current_sum (reset to 0 if it goes negative) and max_sum.",
            "algorithm": "Initialize current_sum = 0 and max_sum = -infinity. For each element, current_sum = max(element, current_sum + element). max_sum = max(max_sum, current_sum). Return max_sum.",
            "time_complexity": "O(n)",
            "space_complexity": "O(1)",
            "dry_run": ["current_sum=0, max_sum=-inf. num=-2, current_sum=max(-2,0-2)=-2, max_sum=-2.", "num=1, current_sum=max(1,-2+1)=1, max_sum=1.", "num=-3, current_sum=max(-3,1-3)=-2, max_sum=1.", "num=4, current_sum=max(4,-2+4)=4, max_sum=4.", "num=-1, current_sum=max(-1,4-1)=3, max_sum=4.", "num=2, current_sum=max(2,3+2)=5, max_sum=5.", "num=1, current_sum=max(1,5+1)=6, max_sum=6.", "num=-5, current_sum=max(-5,6-5)=1, max_sum=6.", "num=4, current_sum=max(4,1+4)=5, max_sum=6."],
            "common_mistakes": ["Not handling all-negative arrays.", "Initializing max_sum to 0 instead of -infinity."],
            "interview_tips": ["Mention Kadane's algorithm by name.", "Handle the edge case of all-negative arrays carefully."],
            "visualization_data": {"type": "kadane", "values": [-2, 1, -3, 4, -1, 2, 1, -5, 4], "target": None},
        },
        "trapping-rain-water": {
            "problem_statement": "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after rain.",
            "constraints": ["1 <= n <= 2 * 10^4", "0 <= height[i] <= 10^4"],
            "examples": [{"input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]", "output": "6", "explanation": "The above elevation map is represented by the array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped."}],
            "hints": ["Precompute left_max and right_max arrays.", "Water at index i = min(left_max[i], right_max[i]) - height[i]."],
            "thinking_process": "Water trapped at each position depends on the shorter of the tallest bars to its left and right, minus the height of the bar itself. We precompute prefix and suffix maximums to answer each position in O(1).",
            "brute_force": "For each index, scan left and right to find the tallest bar on each side. Water = min(left_max, right_max) - height. This is O(n^2).",
            "optimal_approach": "Precompute left_max and right_max arrays in O(n) each, then compute water at each index in O(1). Total O(n) time and O(n) space. Can be optimized to O(1) space with two pointers.",
            "algorithm": "Build left_max array where left_max[i] = max(height[0..i]). Build right_max array where right_max[i] = max(height[i..n-1]). For each i, water += min(left_max[i], right_max[i]) - height[i].",
            "time_complexity": "O(n)",
            "space_complexity": "O(n) for arrays, O(1) with two pointers.",
            "dry_run": ["left_max = [0,1,1,2,2,2,2,3,3,3,3,3]. right_max = [3,3,3,3,3,3,3,3,2,2,2,1].", "i=0: min(0,3)-0 = 0.", "i=1: min(1,3)-1 = 0.", "i=2: min(1,3)-0 = 1.", "i=3: min(2,3)-2 = 0.", "i=4: min(2,3)-1 = 1.", "i=5: min(2,3)-0 = 2.", "i=6: min(2,3)-1 = 1.", "i=7: min(3,3)-3 = 0.", "i=8: min(3,2)-2 = 0.", "i=9: min(3,2)-1 = 1.", "i=10: min(3,2)-2 = 0.", "i=11: min(3,1)-1 = 0.", "Total = 6."],
            "common_mistakes": ["Forgetting that water can only be trapped if both sides have taller bars.", "Mixing up left_max and right_max."],
            "interview_tips": ["Explain the two-pointer O(1) space optimization.", "Mention that the answer is the sum of min(left_max, right_max) - height at each index."],
            "visualization_data": {"type": "rain_water", "values": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], "target": None},
        },
    }

    allowed_slugs = ["two-sum", "maximum-subarray", "trapping-rain-water"]

    for slug in allowed_slugs:
        title = _slug_to_title(slug)
        data = problem_data.get(slug, {})
        documents.append({
            "id": slug,
            "slug": slug,
            "title": title,
            "topic_id": "arrays",
            "category": "Arrays",
            "difficulty": {"two-sum": "Easy", "maximum-subarray": "Medium", "trapping-rain-water": "Hard"}[slug],
            "problem_statement": data.get("problem_statement", f"Solve the {title} problem."),
            "constraints": data.get("constraints", ["Input size can be large; avoid unnecessary nested scans.", "Handle empty and boundary inputs."]),
            "examples": data.get("examples", [{"input": "representative input", "output": "expected result"}]),
            "hints": data.get("hints", [f"Identify the core {title.lower()} invariant.", "Write the brute-force version before optimizing."]),
            "thinking_process": data.get("thinking_process", "Clarify the output, inspect constraints, then choose the smallest state that preserves needed information."),
            "brute_force": data.get("brute_force", "Enumerate all candidate choices and validate each one."),
            "optimal_approach": data.get("optimal_approach", "Use the optimal data-structure-driven approach to avoid repeated work."),
            "algorithm": data.get("algorithm", "Initialize state, scan the input once, update state, and return the recorded answer."),
            "time_complexity": data.get("time_complexity", "O(n)"),
            "space_complexity": data.get("space_complexity", "O(1)"),
            "dry_run": data.get("dry_run", ["Initialize the state.", "Process the first item.", "Update the answer when the invariant is satisfied."]),
            "common_mistakes": data.get("common_mistakes", ["Missing a boundary condition.", "Updating state in the wrong order."]),
            "interview_tips": data.get("interview_tips", ["Name the invariant.", "State time and space complexity after coding."]),
            "related_problem_ids": [s for s in allowed_slugs if s != slug],
            "visualization_data": data.get("visualization_data"),
            "solutions": _solutions(slug),
        })
    return documents


def _slug_to_title(slug: str) -> str:
    return slug.replace("-", " ").title()


def build_quizzes() -> list[dict]:
    return [{
        "id": "arrays-quiz",
        "topic_id": "arrays",
        "title": "Arrays Foundations",
        "difficulty": "Beginner",
        "questions": [
            {"id": "arrays-q1", "question": "What is the time complexity of accessing an element by index in an array?", "options": [{"id": "a", "text": "O(1)"}, {"id": "b", "text": "O(n)"}, {"id": "c", "text": "O(log n)"}, {"id": "d", "text": "O(n^2)"}], "correct_answer": "a", "explanation": "Arrays provide constant-time random access because elements are stored in contiguous memory."},
            {"id": "arrays-q2", "question": "Which operation is expensive in a static array?", "options": [{"id": "a", "text": "Reading an element"}, {"id": "b", "text": "Updating an element"}, {"id": "c", "text": "Inserting at the end (if capacity remains)"}, {"id": "d", "text": "Inserting at the beginning"}], "correct_answer": "d", "explanation": "Inserting at the beginning requires shifting all existing elements to the right."},
            {"id": "arrays-q3", "question": "What is the space complexity of reversing an array in place?", "options": [{"id": "a", "text": "O(n)"}, {"id": "b", "text": "O(1)"}, {"id": "c", "text": "O(log n)"}, {"id": "d", "text": "O(n^2)"}], "correct_answer": "b", "explanation": "In-place reversal uses only a constant amount of extra space for temporary variables."},
            {"id": "arrays-q4", "question": "Which of the following is NOT a property of arrays?", "options": [{"id": "a", "text": "Contiguous memory allocation"}, {"id": "b", "text": "Fixed size (in static arrays)"}, {"id": "c", "text": "O(1) random access"}, {"id": "d", "text": "Efficient arbitrary insertion"}], "correct_answer": "d", "explanation": "Arrays do not support efficient arbitrary insertion because elements must be shifted."},
            {"id": "arrays-q5", "question": "When does array traversal take O(n) time?", "options": [{"id": "a", "text": "When accessing the first element"}, {"id": "b", "text": "When visiting every element once"}, {"id": "c", "text": "When inserting at index 0"}, {"id": "d", "text": "When searching in a sorted array"}], "correct_answer": "b", "explanation": "Visiting every element once requires n steps, giving O(n) time."},
        ],
    }]
