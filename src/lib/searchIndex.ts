export type SearchItem = {
  label: string;
  keywords: string[];
  route: string;
  op?: string;
  topic: string;
};

export const SEARCH_INDEX: SearchItem[] = [
  { label: "Array — Insert", keywords: ["array", "insert", "add"], route: "/array", op: "insertEnd", topic: "Array" },
  { label: "Array — Delete", keywords: ["array", "delete", "remove"], route: "/array", op: "deleteEnd", topic: "Array" },
  { label: "Array — Search", keywords: ["array", "search", "linear"], route: "/array", op: "search", topic: "Array" },
  { label: "Array — Sort", keywords: ["array", "sort", "bubble"], route: "/array", op: "sort", topic: "Array" },
  { label: "Array — Reverse", keywords: ["array", "reverse"], route: "/array", op: "reverse", topic: "Array" },
  { label: "Stack — Push", keywords: ["stack", "push"], route: "/stack", op: "push", topic: "Stack" },
  { label: "Stack — Pop", keywords: ["stack", "pop"], route: "/stack", op: "pop", topic: "Stack" },
  { label: "Stack — Peek", keywords: ["stack", "peek", "top"], route: "/stack", op: "peek", topic: "Stack" },
  { label: "Queue — Enqueue", keywords: ["queue", "enqueue"], route: "/queue", op: "enqueue", topic: "Queue" },
  { label: "Queue — Dequeue", keywords: ["queue", "dequeue"], route: "/queue", op: "dequeue", topic: "Queue" },
  { label: "Circular Queue", keywords: ["circular", "queue"], route: "/circular-queue", topic: "Circular Queue" },
  { label: "Deque", keywords: ["deque", "double", "ended"], route: "/deque", topic: "Deque" },
  { label: "Linked List — Insert", keywords: ["linked", "list", "insert"], route: "/linked-list", op: "insertEnd", topic: "Linked List" },
  { label: "Linked List — Delete", keywords: ["linked", "list", "delete"], route: "/linked-list", op: "deleteEnd", topic: "Linked List" },
  { label: "Linked List — Reverse", keywords: ["linked", "list", "reverse"], route: "/linked-list", op: "reverse", topic: "Linked List" },
  { label: "BST — Insert", keywords: ["bst", "tree", "binary", "insert"], route: "/bst", op: "insert", topic: "BST" },
  { label: "BST — Inorder Traversal", keywords: ["bst", "inorder", "traverse"], route: "/bst", op: "inorder", topic: "BST" },
  { label: "BST — BFS Level Order", keywords: ["bst", "level", "bfs"], route: "/bst", op: "level", topic: "BST" },
  { label: "Heap — Insert", keywords: ["heap", "insert", "min", "max"], route: "/heap", op: "insert", topic: "Heap" },
  { label: "Graph — BFS", keywords: ["graph", "bfs", "breadth"], route: "/graph", op: "bfs", topic: "Graph" },
  { label: "Graph — DFS", keywords: ["graph", "dfs", "depth"], route: "/graph", op: "dfs", topic: "Graph" },
  { label: "Hash Table", keywords: ["hash", "table", "map"], route: "/hash-table", topic: "Hash Table" },
  { label: "Linear Search", keywords: ["linear", "search"], route: "/searching", op: "linear", topic: "Searching" },
  { label: "Binary Search", keywords: ["binary", "search"], route: "/searching", op: "binary", topic: "Searching" },
  { label: "Bubble Sort", keywords: ["bubble", "sort"], route: "/sorting", op: "bubble", topic: "Sorting" },
  { label: "Quick Sort", keywords: ["quick", "sort"], route: "/sorting", op: "quick", topic: "Sorting" },
  { label: "Merge Sort", keywords: ["merge", "sort"], route: "/sorting", op: "merge", topic: "Sorting" },
  { label: "Insertion Sort", keywords: ["insertion", "sort"], route: "/sorting", op: "insertion", topic: "Sorting" },
  { label: "Selection Sort", keywords: ["selection", "sort"], route: "/sorting", op: "selection", topic: "Sorting" },
  { label: "Heap Sort", keywords: ["heap", "sort"], route: "/sorting", op: "heap", topic: "Sorting" },
  { label: "Complexity Cheatsheet", keywords: ["complexity", "big o"], route: "/complexity", topic: "Complexity" },
  { label: "Quizzes", keywords: ["quiz", "test"], route: "/quiz", topic: "Quiz" },
];

export function searchIndex(q: string): SearchItem[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return SEARCH_INDEX.filter(
    (i) => i.label.toLowerCase().includes(s) || i.keywords.some((k) => k.includes(s)),
  ).slice(0, 8);
}
