"use client"

import { useState } from "react"
import { AlertTriangle, CheckCircle, Code, ExternalLink, Eye, EyeOff, Info, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface MistakeExample {
  id: string
  title: string
  description: string
  wrongCode: string
  correctCode: string
  explanation: string
  tags: string[]
  difficulty: "beginner" | "intermediate" | "advanced"
}

// This would typically come from a database or API
// Here we're generating examples based on our roadmap data
const generateMistakeExamples = (): MistakeExample[] => {
  const examples: MistakeExample[] = [
    // Time & Space Complexity
    {
      id: "wrong-complexity-analysis",
      title: "Wrong Complexity Analysis",
      description: "Incorrectly analyzing the time complexity of nested loops",
      wrongCode: `// What's the time complexity?
for (int i = 0; i < n; i++) {
  for (int j = i; j < n; j++) {
    // Some O(1) operation
  }
}
// Incorrectly analyzed as O(n³)`,
      correctCode: `// Correct analysis
for (int i = 0; i < n; i++) {
  for (int j = i; j < n; j++) {
    // Some O(1) operation
  }
}
// Correct: O(n²) because:
// i=0: n iterations
// i=1: n-1 iterations
// ...
// i=n-1: 1 iteration
// Total: n + (n-1) + ... + 1 = n(n+1)/2 ∈ O(n²)`,
      explanation:
        "Many programmers incorrectly analyze nested loops. When the inner loop's range depends on the outer loop's variable, you need to sum up all iterations. In this case, it's still O(n²), but the reasoning matters for more complex cases.",
      tags: ["time-complexity", "analysis", "nested-loops"],
      difficulty: "beginner",
    },

    // Integer Overflow
    {
      id: "integer-overflow",
      title: "Integer Overflow",
      description: "Not accounting for integer overflow in calculations",
      wrongCode: `// Calculate sum of array
int sum = 0;
for (int i = 0; i < n; i++) {
  sum += arr[i]; // Might overflow if arr has large values
}
return sum;`,
      correctCode: `// Using long long to prevent overflow
long long sum = 0;
for (int i = 0; i < n; i++) {
  sum += arr[i]; // Safe from overflow for much larger values
}
return sum;`,
      explanation:
        "Integer overflow is a common source of bugs in competitive programming. When working with potentially large numbers, always use appropriate data types like long long in C++ or long in Java. Be especially careful with intermediate calculations that might overflow even if the final result fits in a smaller type.",
      tags: ["overflow", "data-types", "arithmetic"],
      difficulty: "beginner",
    },

    // Off-by-one errors
    {
      id: "off-by-one-errors",
      title: "Off-by-One Errors",
      description: "Incorrect array indexing or loop boundaries",
      wrongCode: `// Print all elements of an array
for (int i = 1; i <= arr.size(); i++) {
  cout << arr[i] << " "; // Incorrect indexing
}`,
      correctCode: `// Correct indexing
for (int i = 0; i < arr.size(); i++) {
  cout << arr[i] << " "; // Correct indexing
}`,
      explanation:
        "Off-by-one errors are extremely common. Remember that arrays are typically 0-indexed in most languages. Always double-check your loop boundaries and array accesses, especially when translating from mathematical formulas (which often use 1-indexing) to code.",
      tags: ["arrays", "indexing", "loops"],
      difficulty: "beginner",
    },

    // Slow I/O
    {
      id: "slow-io",
      title: "Slow I/O Operations",
      description: "Using inefficient input/output methods",
      wrongCode: `// Slow I/O in C++
#include <iostream>
using namespace std;

int main() {
  int n;
  cin >> n;
  for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    cout << x << endl; // Very slow!
  }
}`,
      correctCode: `// Fast I/O in C++
#include <iostream>
using namespace std;

int main() {
  ios_base::sync_with_stdio(false);
  cin.tie(NULL);
  
  int n;
  cin >> n;
  for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    cout << x << "\\n"; // Much faster than endl
  }
}`,
      explanation:
        "In competitive programming, I/O operations can be a bottleneck. In C++, using ios_base::sync_with_stdio(false) and cin.tie(NULL) can significantly speed up input/output operations. Also, use '\\n' instead of endl to avoid unnecessary buffer flushes.",
      tags: ["io", "optimization", "performance"],
      difficulty: "beginner",
    },

    // Not reading problem carefully
    {
      id: "not-reading-problem-carefully",
      title: "Not Reading Problem Carefully",
      description: "Missing edge cases or constraints mentioned in problem statement",
      wrongCode: `// Problem: Find maximum element in array
// Constraint: Array can be empty
int findMax(vector<int>& arr) {
  int maxVal = arr[0]; // Bug: What if array is empty?
  for (int i = 1; i < arr.size(); i++) {
    maxVal = max(maxVal, arr[i]);
  }
  return maxVal;
}`,
      correctCode: `// Correct implementation considering constraints
int findMax(vector<int>& arr) {
  if (arr.empty()) {
    return -1; // Or handle according to problem requirements
  }
  
  int maxVal = arr[0];
  for (int i = 1; i < arr.size(); i++) {
    maxVal = max(maxVal, arr[i]);
  }
  return maxVal;
}`,
      explanation:
        "Always read the problem statement carefully, especially constraints and edge cases. Many bugs come from not handling special cases like empty inputs, single elements, or boundary values mentioned in the problem.",
      tags: ["problem-reading", "edge-cases", "constraints"],
      difficulty: "beginner",
    },

    // Missing edge cases
    {
      id: "missing-edge-cases",
      title: "Missing Edge Cases",
      description: "Not handling boundary conditions properly",
      wrongCode: `// Binary search implementation
int binarySearch(vector<int>& arr, int target) {
  int left = 0, right = arr.size() - 1;
  while (left <= right) {
    int mid = (left + right) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1; // What about empty array?
}`,
      correctCode: `// Correct binary search with edge case handling
int binarySearch(vector<int>& arr, int target) {
  if (arr.empty()) return -1; // Handle empty array
  
  int left = 0, right = arr.size() - 1;
  while (left <= right) {
    int mid = left + (right - left) / 2; // Avoid overflow
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
      explanation:
        "Always consider edge cases: empty inputs, single elements, minimum/maximum values, and boundary conditions. Test your solution with these cases before submitting.",
      tags: ["edge-cases", "binary-search", "boundary-conditions"],
      difficulty: "beginner",
    },

    // Overcomplicating solutions
    {
      id: "overcomplicating-solutions",
      title: "Overcomplicating Solutions",
      description: "Using complex algorithms when simple ones suffice",
      wrongCode: `// Finding if array contains duplicate
// Using complex data structures unnecessarily
bool hasDuplicate(vector<int>& arr) {
  map<int, int> freq;
  for (int num : arr) {
    freq[num]++;
    if (freq[num] > 1) return true;
  }
  return false;
}`,
      correctCode: `// Simple and efficient solution
bool hasDuplicate(vector<int>& arr) {
  unordered_set<int> seen;
  for (int num : arr) {
    if (seen.count(num)) return true;
    seen.insert(num);
  }
  return false;
}`,
      explanation:
        "Don't overcomplicate solutions. Often, the simplest approach that meets the time complexity requirements is the best. Use appropriate data structures - unordered_set for existence checks, not map unless you need ordering.",
      tags: ["simplicity", "data-structures", "optimization"],
      difficulty: "beginner",
    },

    // Wrong boundary conditions
    {
      id: "wrong-boundary-conditions",
      title: "Wrong Boundary Conditions",
      description: "Incorrect loop boundaries in binary search",
      wrongCode: `// Buggy binary search - infinite loop potential
int binarySearch(vector<int>& arr, int target) {
  int left = 0, right = arr.size();
  while (left < right) {
    int mid = (left + right) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid; // Bug: should be mid + 1
    else right = mid;
  }
  return -1;
}`,
      correctCode: `// Correct binary search boundaries
int binarySearch(vector<int>& arr, int target) {
  int left = 0, right = arr.size() - 1;
  while (left <= right) {
    int mid = left + (right - left) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
      explanation:
        "Binary search is notoriously difficult to implement correctly. Common mistakes include: incorrect loop condition (left < right vs left <= right), not updating pointers correctly (mid vs mid±1), and potential integer overflow when calculating mid.",
      tags: ["binary-search", "boundaries", "infinite-loops"],
      difficulty: "intermediate",
    },

    // Inefficient prime checking
    {
      id: "inefficient-prime-checking",
      title: "Inefficient Prime Checking",
      description: "Using O(n) instead of O(√n) for primality testing",
      wrongCode: `// Inefficient prime check - O(n)
bool isPrime(int n) {
  if (n <= 1) return false;
  for (int i = 2; i < n; i++) {
    if (n % i == 0) return false;
  }
  return true;
}`,
      correctCode: `// Efficient prime check - O(√n)
bool isPrime(int n) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 == 0 || n % 3 == 0) return false;
  
  for (int i = 5; i * i <= n; i += 6) {
    if (n % i == 0 || n % (i + 2) == 0) return false;
  }
  return true;
}`,
      explanation:
        "For primality testing, you only need to check divisors up to √n, not n. This reduces time complexity from O(n) to O(√n). Further optimizations include checking 2 and 3 separately, then checking only numbers of form 6k±1.",
      tags: ["prime-numbers", "optimization", "number-theory"],
      difficulty: "beginner",
    },

    // Wrong modular operations
    {
      id: "wrong-modular-operations",
      title: "Wrong Modular Operations",
      description: "Incorrect handling of modular arithmetic",
      wrongCode: `// Incorrect modular arithmetic
int mod = 1e9 + 7;
long long factorial(int n) {
  long long result = 1;
  for (int i = 1; i <= n; i++) {
    result = result * i; // Overflow before taking mod
  }
  return result % mod;
}`,
      correctCode: `// Correct modular arithmetic
int mod = 1e9 + 7;
long long factorial(int n) {
  long long result = 1;
  for (int i = 1; i <= n; i++) {
    result = (result * i) % mod; // Take mod at each step
  }
  return result;
}`,
      explanation:
        "When working with modular arithmetic, take the modulo at each step to prevent overflow. Don't wait until the end to take modulo, as intermediate results might overflow. Also remember that (a + b) % mod = ((a % mod) + (b % mod)) % mod.",
      tags: ["modular-arithmetic", "overflow", "number-theory"],
      difficulty: "intermediate",
    },

    // Memory limit exceeded
    {
      id: "memory-limit-exceeded",
      title: "Memory Limit Exceeded",
      description: "Using too much memory with inefficient data structures",
      wrongCode: `// Memory inefficient - storing all pairs
vector<vector<int>> allPairs;
for (int i = 0; i < n; i++) {
  for (int j = i + 1; j < n; j++) {
    allPairs.push_back({i, j}); // O(n²) memory
  }
}`,
      correctCode: `// Memory efficient - process pairs on the fly
for (int i = 0; i < n; i++) {
  for (int j = i + 1; j < n; j++) {
    // Process pair (i, j) immediately
    // Don't store unless absolutely necessary
  }
}`,
      explanation:
        "Be mindful of memory constraints. Don't store data unnecessarily. If you can process data on-the-fly, do so instead of storing everything in memory. Consider the memory complexity of your data structures.",
      tags: ["memory-optimization", "space-complexity", "efficiency"],
      difficulty: "intermediate",
    },

    // Hash collision issues
    {
      id: "hash-collision-issues",
      title: "Hash Collision Issues",
      description: "Problems with hash-based data structures in competitive programming",
      wrongCode: `// Vulnerable to hash collision attacks
unordered_map<string, int> freq;
// In some contests, this can be hacked with
// specially crafted inputs that cause collisions`,
      correctCode: `// More robust approach
map<string, int> freq; // Guaranteed O(log n) operations
// Or use custom hash function
struct CustomHash {
  size_t operator()(const string& s) const {
    return hash<string>{}(s) ^ 0x9e3779b9;
  }
};
unordered_map<string, int, CustomHash> freq;`,
      explanation:
        "In competitive programming, hash-based containers like unordered_map can be vulnerable to collision attacks. When performance is critical and you're worried about worst-case behavior, consider using balanced trees (map/set) or custom hash functions.",
      tags: ["hashing", "data-structures", "security"],
      difficulty: "advanced",
    },

    // Wrong complexity calculation
    {
      id: "wrong-complexity-calculation",
      title: "Wrong Complexity Calculation",
      description: "Misunderstanding time limits and complexity requirements",
      wrongCode: `// Thinking this is fast enough for n=10^5
for (int i = 0; i < n; i++) {
  for (int j = 0; j < n; j++) {
    for (int k = 0; k < n; k++) {
      // O(n³) = 10^15 operations - too slow!
    }
  }
}`,
      correctCode: `// Understanding time limits
// Rule of thumb: ~10^8 operations per second
// For n=10^5:
// O(n) = 10^5 ✓
// O(n log n) = ~1.7×10^6 ✓  
// O(n²) = 10^10 ✗ (too slow)
// O(n³) = 10^15 ✗ (way too slow)

// Use appropriate algorithm for constraints
// For n=10^5, need O(n log n) or better`,
      explanation:
        "Understand time complexity limits. Generally, ~10^8 operations can run in 1 second. For n=10^5, O(n²) algorithms will likely TLE. Always check if your algorithm's complexity fits within time limits before implementing.",
      tags: ["time-complexity", "performance", "time-limits"],
      difficulty: "beginner",
    },

    // Cache complexity
    {
      id: "cache-complexity",
      title: "Cache Inefficiency",
      description: "Not considering cache-friendly memory access patterns",
      wrongCode: `// Cache-unfriendly access pattern
int matrix[1000][1000];
for (int j = 0; j < 1000; j++) {
  for (int i = 0; i < 1000; i++) {
    matrix[i][j] = i + j; // Column-wise access
  }
}`,
      correctCode: `// Cache-friendly access pattern
int matrix[1000][1000];
for (int i = 0; i < 1000; i++) {
  for (int j = 0; j < 1000; j++) {
    matrix[i][j] = i + j; // Row-wise access
  }
}`,
      explanation:
        "Memory access patterns matter for performance. In row-major languages like C++, accessing arrays row-wise is much faster than column-wise due to cache locality. This can make a significant difference in performance for large arrays.",
      tags: ["cache", "memory-access", "optimization"],
      difficulty: "advanced",
    },
  ]

  return examples
}

const mistakeExamples = generateMistakeExamples()

export function CommonMistakesGuide() {
  const [selectedMistake, setSelectedMistake] = useState<MistakeExample | null>(null)
  const [showSolution, setShowSolution] = useState(false)
  const [filter, setFilter] = useState<string>("all")
  const [difficulty, setDifficulty] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredMistakes = mistakeExamples.filter((mistake) => {
    const matchesFilter =
      filter === "all" || mistake.tags.some((tag) => tag.toLowerCase().includes(filter.toLowerCase()))
    const matchesDifficulty = difficulty === "all" || mistake.difficulty === difficulty
    const matchesSearch =
      searchQuery === "" ||
      mistake.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mistake.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mistake.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    return matchesFilter && matchesDifficulty && matchesSearch
  })

  // Group mistakes by category
  const mistakesByCategory: Record<string, MistakeExample[]> = {}
  filteredMistakes.forEach((mistake) => {
    const mainCategory = mistake.tags[0] || "general"
    if (!mistakesByCategory[mainCategory]) {
      mistakesByCategory[mainCategory] = []
    }
    mistakesByCategory[mainCategory].push(mistake)
  })

  // Get unique tags for filtering
  const allTags = Array.from(new Set(mistakeExamples.flatMap((m) => m.tags)))

  const handleMistakeClick = (mistake: MistakeExample) => {
    setSelectedMistake(mistake)
    setShowSolution(false)
  }

  const handleCloseMistake = () => {
    setSelectedMistake(null)
    setShowSolution(false)
  }

  const toggleSolution = () => {
    setShowSolution(!showSolution)
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Common Mistakes in Competitive Programming
          </CardTitle>
          <CardDescription>Learn from typical pitfalls and avoid them in your solutions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Search Mistakes</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by title, description, or tag..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setSearchQuery("")}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Filter by Category</label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {allTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Filter by Difficulty</label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="all">All Difficulties</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMistakes.length > 0 ? (
                filteredMistakes.map((mistake) => (
                  <Card
                    key={mistake.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handleMistakeClick(mistake)}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-base flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        {mistake.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground mb-3">{mistake.description}</p>
                      <div className="flex flex-wrap gap-1">
                        <Badge
                          variant="outline"
                          className={cn(
                            mistake.difficulty === "beginner" && "bg-green-50 text-green-700",
                            mistake.difficulty === "intermediate" && "bg-amber-50 text-amber-700",
                            mistake.difficulty === "advanced" && "bg-red-50 text-red-700",
                          )}
                        >
                          {mistake.difficulty}
                        </Badge>
                        {mistake.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag.replace(/-/g, " ")}
                          </Badge>
                        ))}
                        {mistake.tags.length > 2 && <Badge variant="outline">+{mistake.tags.length - 2}</Badge>}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center p-8 text-center">
                  <Info className="h-12 w-12 text-muted-foreground mb-2" />
                  <h3 className="text-lg font-medium">No mistakes found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters or search query</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mistake Detail Modal */}
      {selectedMistake && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl mb-1 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    {selectedMistake.title}
                  </CardTitle>
                  <CardDescription>{selectedMistake.description}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCloseMistake}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs defaultValue="code">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="code">Code Examples</TabsTrigger>
                  <TabsTrigger value="explanation">Detailed Explanation</TabsTrigger>
                </TabsList>
                <TabsContent value="code" className="space-y-4 pt-4">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium flex items-center gap-2">
                          <X className="h-4 w-4 text-red-500" />
                          Common Mistake
                        </h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleSolution}
                          className="text-xs flex items-center gap-1"
                        >
                          {showSolution ? (
                            <>
                              <EyeOff className="h-3 w-3" />
                              Hide Solution
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" />
                              Show Solution
                            </>
                          )}
                        </Button>
                      </div>
                      <div className="relative rounded-md bg-slate-950 text-slate-50 p-4 overflow-x-auto text-sm font-mono">
                        <pre>{selectedMistake.wrongCode}</pre>
                      </div>
                    </div>

                    {showSolution && (
                      <div>
                        <h3 className="font-medium flex items-center gap-2 mb-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Correct Implementation
                        </h3>
                        <div className="relative rounded-md bg-slate-950 text-slate-50 p-4 overflow-x-auto text-sm font-mono">
                          <pre>{selectedMistake.correctCode}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
                <TabsContent value="explanation" className="pt-4">
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-100 rounded-md p-4">
                      <h3 className="font-medium flex items-center gap-2 mb-2 text-blue-800">
                        <Info className="h-4 w-4" />
                        Why This Happens
                      </h3>
                      <p className="text-blue-700">{selectedMistake.explanation}</p>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Related Topics</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedMistake.tags.map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag.replace(/-/g, " ")}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Practice Recommendations</h3>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <Code className="h-4 w-4 text-green-600 mt-0.5" />
                          <span>Try implementing both versions and test with edge cases</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Code className="h-4 w-4 text-green-600 mt-0.5" />
                          <span>Look for this pattern in your existing code</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Code className="h-4 w-4 text-green-600 mt-0.5" />
                          <span>Create test cases that specifically target this issue</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-4">
              <Button variant="outline" onClick={handleCloseMistake}>
                Close
              </Button>
              <Button className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                Practice Similar Problems
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Categorized View */}
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Mistakes by Category</CardTitle>
          <CardDescription>Browse common mistakes organized by topic</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {Object.entries(mistakesByCategory).map(([category, mistakes]) => (
              <AccordionItem key={category} value={category}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <span className="capitalize">{category.replace(/-/g, " ")}</span>
                    <Badge variant="outline">{mistakes.length}</Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 pt-2">
                    {mistakes.map((mistake) => (
                      <div
                        key={mistake.id}
                        className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50 cursor-pointer"
                        onClick={() => handleMistakeClick(mistake)}
                      >
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <span>{mistake.title}</span>
                        </div>
                        <Badge
                          className={cn(
                            "ml-auto",
                            mistake.difficulty === "beginner" && "bg-green-100 text-green-800",
                            mistake.difficulty === "intermediate" && "bg-amber-100 text-amber-800",
                            mistake.difficulty === "advanced" && "bg-red-100 text-red-800",
                          )}
                        >
                          {mistake.difficulty}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Interactive Quiz */}
      <Card className="border-0 bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Test Your Knowledge</CardTitle>
          <CardDescription>Can you spot the mistakes in these code snippets?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center p-8">
            <Button>Start Interactive Quiz</Button>
            <p className="text-sm text-muted-foreground mt-2">Test your ability to identify and fix common mistakes</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
