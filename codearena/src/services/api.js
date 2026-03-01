import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

/**
 * Fetch question details by ID.
 * GET /api/questions/:id
 */
export async function fetchQuestion(questionId) {
  try {
    const { data } = await client.get(`/questions/${questionId}`);
    return data;
  } catch (err) {
    // Return mock data when backend is unavailable (dev mode)
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock question data");
      return MOCK_QUESTION;
    }
    throw new Error(err.response?.data?.message || "Failed to fetch question.");
  }
}

/**
 * Fetch user's unique puzzle input.
 * GET /api/puzzle/:questionId?userId=xxx
 */
export async function fetchPuzzleInput(questionId, userId) {
  try {
    const { data } = await client.get(`/puzzle/${questionId}`, { params: { userId } });
    return data.input || data;
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock puzzle input");
      return MOCK_PUZZLE_INPUT;
    }
    throw new Error(err.response?.data?.message || "Failed to fetch puzzle input.");
  }
}

/**
 * Submit an answer.
 * POST /api/submit
 */
export async function submitAnswer({ userId, questionId, answer }) {
  try {
    const { data } = await client.post("/submit", { userId, questionId, answer });
    return data;
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn("[api] Using mock submission response");
      // Simulate 50% chance correct for demo
      const correct = answer === "142" || answer.toLowerCase() === "answer";
      return {
        correct,
        submittedAnswer: answer,
        expectedAnswer: correct ? answer : "142",
        message: correct ? "Perfect! You nailed it! 🎉" : "So close! Check your accumulation logic.",
        points: correct ? 100 : 0,
      };
    }
    throw new Error(err.response?.data?.message || "Submission failed.");
  }
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_QUESTION = {
  id: "1",
  title: "Placeholder Problem",
  difficulty: "Medium",
  tags: ["Example"],
  description:
    "This is a dummy problem used for layout and testing. The real questions will be supplied by the backend service.",
  descriptionExtra:
    "Feel free to ignore this content; it’s only here so the UI has something to render while the API is being built.",
  examples: [
    {
      input: "foo",
      output: "bar",
      explanation: "This is a mock example entry.",
    },
  ],
  constraints: [
    "No real constraints",
  ],
  starterTemplates: {
    python: `import sys

def solve(data: str) -> int:
    lines = data.strip().split("\\n")
    total = 0
    for line in lines:
        digits = [c for c in line if c.isdigit()]
        if digits:
            total += int(digits[0] + digits[-1])
    return total

# Read puzzle input
puzzle_input = """PASTE_INPUT_HERE"""
print(solve(puzzle_input))
`,
    javascript: `function solve(data) {
  const lines = data.trim().split('\\n');
  let total = 0;
  for (const line of lines) {
    const digits = line.split('').filter(c => /\\d/.test(c));
    if (digits.length > 0) {
      total += parseInt(digits[0] + digits[digits.length - 1]);
    }
  }
  return total;
}

const puzzleInput = \`PASTE_INPUT_HERE\`;
console.log(solve(puzzleInput));
`,
    java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        String input = "PASTE_INPUT_HERE";
        System.out.println(solve(input));
    }
    
    static int solve(String data) {
        String[] lines = data.trim().split("\\\\n");
        int total = 0;
        for (String line : lines) {
            List<Character> digits = new ArrayList<>();
            for (char c : line.toCharArray()) {
                if (Character.isDigit(c)) digits.add(c);
            }
            if (!digits.isEmpty()) {
                total += Integer.parseInt("" + digits.get(0) + digits.get(digits.size()-1));
            }
        }
        return total;
    }
}
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;

int solve(const string& data) {
    istringstream ss(data);
    string line;
    int total = 0;
    while (getline(ss, line)) {
        vector<char> digits;
        for (char c : line) if (isdigit(c)) digits.push_back(c);
        if (!digits.empty()) {
            total += stoi(string(1, digits.front()) + string(1, digits.back()));
        }
    }
    return total;
}

int main() {
    string input = R"(PASTE_INPUT_HERE)";
    cout << solve(input) << endl;
    return 0;
}
`,
    c: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    // Read from stdin or hardcode input
    char line[256];
    int total = 0;
    while (fgets(line, sizeof(line), stdin)) {
        char first = 0, last = 0;
        for (int i = 0; line[i]; i++) {
            if (isdigit(line[i])) {
                if (!first) first = line[i];
                last = line[i];
            }
        }
        if (first) total += (first - '0') * 10 + (last - '0');
    }
    printf("%d\\n", total);
    return 0;
}
`,
  },
};

const MOCK_PUZZLE_INPUT = `two1nine
eightwothree
abcone2threexyz
xtwone3four
4nineeightseven2
zoneight234
7pqrstsixteen
3fiveight2
sevenine7
1twothree
fournine5six
eightwo4
threeight5
1aaa2
5bbb6
oneight
ninethree7
two34five
6fourseven
8eightone`;
