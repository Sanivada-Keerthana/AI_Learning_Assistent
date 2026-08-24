from app.services.content_repository import ContentRepository


class LearningContentService:
    def __init__(self) -> None:
        self.repository = ContentRepository()
        self._content_by_topic = {
            "1": {
                "definition": "Python is a high-level, interpreted programming language known for readability and simplicity.",
                "explanation": "It uses indentation to define blocks and supports many programming paradigms including procedural, object-oriented, and functional styles.",
                "visualization_placeholder": "https://example.com/visualizations/python-basics.png",
                "examples": [
                    "print('Hello, world!')",
                    "for i in range(3): print(i)",
                ],
                "algorithm": "Use a loop to iterate over a sequence and perform an action on each item.",
                "complexity": "O(n) time and O(1) extra space for a simple traversal.",
                "flowchart_placeholder": "https://example.com/flowcharts/python-basics.svg",
                "notes": [
                    "Python uses dynamic typing.",
                    "Indentation is significant.",
                ],
                "related_problems": [
                    "Write a function to calculate the sum of a list.",
                    "Print the first n Fibonacci numbers.",
                ],
            },
            "2": {
                "definition": "JavaScript is a scripting language used primarily for interactive web pages.",
                "explanation": "It runs in browsers and can also be used on the server with Node.js.",
                "visualization_placeholder": "https://example.com/visualizations/javascript-basics.png",
                "examples": [
                    "const greeting = 'Hello';",
                    "function add(a, b) { return a + b; }",
                ],
                "algorithm": "Use variables and functions to transform input into output.",
                "complexity": "O(1) for simple arithmetic operations.",
                "flowchart_placeholder": "https://example.com/flowcharts/javascript-basics.svg",
                "notes": [
                    "JavaScript is dynamically typed.",
                    "Functions are first-class citizens.",
                ],
                "related_problems": [
                    "Create a countdown timer.",
                    "Validate user input in a form.",
                ],
            },
            "3": {
                "definition": "Data structures organize and store data efficiently for access and modification.",
                "explanation": "They are fundamental to problem solving because they influence how quickly algorithms can operate.",
                "visualization_placeholder": "https://example.com/visualizations/data-structures.png",
                "examples": [
                    "[1, 2, 3]",
                    "{\"name\": \"Ada\"}",
                ],
                "algorithm": "Choose the right structure based on access patterns and mutation requirements.",
                "complexity": "Depends on the operation and data structure used.",
                "flowchart_placeholder": "https://example.com/flowcharts/data-structures.svg",
                "notes": [
                    "Arrays are fast for indexed access.",
                    "Linked lists are flexible for insertions.",
                ],
                "related_problems": [
                    "Implement a stack using arrays.",
                    "Find the kth element in a linked list.",
                ],
            },
        }

    async def get_content(self, topic_id: str):
        return await self.repository.get_learning_content(topic_id)
