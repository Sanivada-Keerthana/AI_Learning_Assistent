from typing import Any


class ProblemService:
    def __init__(self) -> None:
        self._problems = [
            {
                "id": "1",
                "title": "Two Sum",
                "difficulty": "Easy",
                "category": "Arrays",
                "statement": "Given an array of integers and a target, return the indices of two numbers that add up to the target.",
                "examples": [
                    {"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]"},
                ],
                "constraints": ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9"],
                "approach": "Use a hash map to track seen values and their indices.",
                "brute_force": "Check every pair of elements and compare their sum to the target.",
                "optimal_solution": "Store each number in a map while scanning once.",
                "algorithm": "Hash map traversal",
                "complexity": "O(n) time and O(n) space",
                "visualization_placeholder": "https://example.com/visualizations/two-sum.png",
                "dry_run_placeholder": "https://example.com/dry-runs/two-sum.html",
                "solutions": [
                    {"language": "Java", "code": "class Solution { public int[] twoSum(int[] nums, int target) { return new int[]{}; } }"},
                    {"language": "Python", "code": "def two_sum(nums, target):\n    pass"},
                    {"language": "C++", "code": "vector<int> twoSum(vector<int>& nums, int target) { return {}; }"},
                    {"language": "JavaScript", "code": "function twoSum(nums, target) { return []; }"},
                ],
            },
            {
                "id": "2",
                "title": "Longest Substring Without Repeating Characters",
                "difficulty": "Medium",
                "category": "Strings",
                "statement": "Find the length of the longest substring without repeating characters.",
                "examples": [
                    {"input": "s = \"abcabcbb\"", "output": "3"},
                ],
                "constraints": ["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces"],
                "approach": "Use a sliding window and a hash set.",
                "brute_force": "Check every substring and verify uniqueness.",
                "optimal_solution": "Expand the window while maintaining a set of characters in the current substring.",
                "algorithm": "Sliding window",
                "complexity": "O(n) time and O(n) space",
                "visualization_placeholder": "https://example.com/visualizations/longest-substring.png",
                "dry_run_placeholder": "https://example.com/dry-runs/longest-substring.html",
                "solutions": [
                    {"language": "Java", "code": "class Solution { public int lengthOfLongestSubstring(String s) { return 0; } }"},
                    {"language": "Python", "code": "def length_of_longest_substring(s):\n    return 0"},
                    {"language": "C++", "code": "int lengthOfLongestSubstring(string s) { return 0; }"},
                    {"language": "JavaScript", "code": "function lengthOfLongestSubstring(s) { return 0; }"},
                ],
            },
        ]

    def list_problems(self) -> list[dict[str, Any]]:
        return self._problems

    def get_problem(self, problem_id: str) -> dict[str, Any] | None:
        return next((problem for problem in self._problems if problem["id"] == problem_id), None)

    def search_problems(self, query: str) -> list[dict[str, Any]]:
        query = query.lower()
        return [
            problem
            for problem in self._problems
            if query in problem["title"].lower()
            or query in problem["statement"].lower()
            or query in problem["category"].lower()
        ]

    def filter_problems(self, difficulty: str | None = None, category: str | None = None) -> list[dict[str, Any]]:
        results = self._problems
        if difficulty:
            results = [problem for problem in results if problem["difficulty"].lower() == difficulty.lower()]
        if category:
            results = [problem for problem in results if problem["category"].lower() == category.lower()]
        return results
