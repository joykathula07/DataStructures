import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Trophy } from "lucide-react";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "DSA Quiz — DSALab" },
      { name: "description", content: "Test your knowledge across arrays, lists, trees, graphs, sorting and searching." },
    ],
  }),
  component: QuizHome,
});

type Q = { q: string; opts: string[]; a: number };
const TOPICS: Record<string, Q[]> = {
  Arrays: [
    { q: "Access by index in an array is:", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], a: 0 },
    { q: "Insertion at the beginning is:", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], a: 2 },
    { q: "Arrays store elements in:", opts: ["Random memory", "Contiguous memory", "Linked nodes", "Hash buckets"], a: 1 },
    { q: "Search in unsorted array is:", opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], a: 2 },
    { q: "Reversing an array is:", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], a: 2 },
  ],
  "Linked Lists": [
    { q: "Insert at head of singly linked list:", opts: ["O(1)", "O(n)", "O(log n)", "O(n²)"], a: 0 },
    { q: "Search in singly linked list:", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], a: 2 },
    { q: "Doubly linked list nodes have:", opts: ["1 pointer", "2 pointers", "3 pointers", "No pointer"], a: 1 },
    { q: "Reverse linked list iteratively uses:", opts: ["Recursion", "Stack", "Three pointers", "Hash map"], a: 2 },
    { q: "Last node of circular list points to:", opts: ["NULL", "Itself", "Head", "Tail"], a: 2 },
  ],
  Stacks: [
    { q: "Stack follows:", opts: ["FIFO", "LIFO", "Priority", "Random"], a: 1 },
    { q: "Push and pop are:", opts: ["O(1)", "O(n)", "O(log n)", "O(n²)"], a: 0 },
    { q: "Used for function calls:", opts: ["Queue", "Stack", "Heap", "Map"], a: 1 },
    { q: "Stack overflow occurs when:", opts: ["Empty pop", "Full push", "Search miss", "Resize"], a: 1 },
    { q: "Peek returns:", opts: ["Bottom", "Random", "Top", "Removes top"], a: 2 },
  ],
  Queues: [
    { q: "Queue follows:", opts: ["LIFO", "FIFO", "Random", "Priority"], a: 1 },
    { q: "Enqueue adds at:", opts: ["Front", "Rear", "Middle", "Random"], a: 1 },
    { q: "Dequeue removes from:", opts: ["Rear", "Middle", "Front", "Random"], a: 2 },
    { q: "Circular queue avoids:", opts: ["Overflow", "Wasted space", "Recursion", "Hashing"], a: 1 },
    { q: "Deque supports:", opts: ["Only push", "Only pop", "Both ends", "Random access"], a: 2 },
  ],
  Trees: [
    { q: "BST inorder traversal yields:", opts: ["Random", "Sorted ascending", "Reverse sorted", "Level order"], a: 1 },
    { q: "Balanced BST search is:", opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], a: 1 },
    { q: "Height of a leaf node:", opts: ["0", "1", "2", "n"], a: 0 },
    { q: "Heap is usually stored as:", opts: ["Linked list", "Array", "Hash map", "Graph"], a: 1 },
    { q: "Root of min-heap is:", opts: ["Largest", "Smallest", "Median", "Random"], a: 1 },
  ],
  Graphs: [
    { q: "BFS uses a:", opts: ["Stack", "Queue", "Heap", "Tree"], a: 1 },
    { q: "DFS uses (typically):", opts: ["Queue", "Stack/recursion", "Heap", "Hash"], a: 1 },
    { q: "Adjacency list space:", opts: ["O(V)", "O(E)", "O(V+E)", "O(V²)"], a: 2 },
    { q: "BFS finds shortest path in:", opts: ["Weighted graphs", "Unweighted graphs", "Trees only", "Never"], a: 1 },
    { q: "Cycle detection in undirected graph uses:", opts: ["DFS+parent", "BFS+random", "Heap", "Sort"], a: 0 },
  ],
  Sorting: [
    { q: "Best average sort here:", opts: ["Bubble", "Selection", "Quick", "Insertion"], a: 2 },
    { q: "Merge sort is:", opts: ["In-place", "Stable", "O(n²)", "Recursive bubble"], a: 1 },
    { q: "Quick sort worst case:", opts: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"], a: 2 },
    { q: "Heap sort space:", opts: ["O(n)", "O(log n)", "O(1)", "O(n log n)"], a: 2 },
    { q: "Bubble sort best case:", opts: ["O(n)", "O(n log n)", "O(n²)", "O(1)"], a: 0 },
  ],
  Searching: [
    { q: "Binary search requires:", opts: ["Unsorted array", "Sorted array", "Linked list", "Tree only"], a: 1 },
    { q: "Linear search worst case:", opts: ["O(1)", "O(log n)", "O(n)", "O(n²)"], a: 2 },
    { q: "Binary search best case:", opts: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], a: 0 },
    { q: "Binary search per step:", opts: ["Doubles range", "Halves range", "Adds 1", "Multiplies by n"], a: 1 },
    { q: "Linear search works on:", opts: ["Sorted only", "Unsorted only", "Both", "Neither"], a: 2 },
  ],
};

function loadScores(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem("dsa.quiz.scores") || "{}"); } catch { return {}; }
}
function saveScore(topic: string, score: number) {
  const s = loadScores(); s[topic] = Math.max(s[topic] || 0, score);
  localStorage.setItem("dsa.quiz.scores", JSON.stringify(s));
}

function QuizHome() {
  const [topic, setTopic] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  useEffect(() => setScores(loadScores()), []);
  if (topic) return <Quiz topic={topic} onExit={() => { setScores(loadScores()); setTopic(null); }} />;
  return (
    <div className="gradient-bg min-h-[calc(100vh-3.5rem)] p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Quizzes</h1>
          <p className="mt-1 text-sm text-muted-foreground">5 questions per topic. Your best score is saved locally.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.keys(TOPICS).map((t) => (
            <button key={t} onClick={() => setTopic(t)}
              className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 text-left transition hover:border-primary/40 hover:shadow-lg">
              <div>
                <div className="font-semibold">{t}</div>
                <div className="text-xs text-muted-foreground">{TOPICS[t].length} questions</div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {scores[t] !== undefined && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-xs text-[color:var(--success)]">
                    <Trophy className="h-3 w-3" /> {scores[t]}/{TOPICS[t].length}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Quiz({ topic, onExit }: { topic: string; onExit: () => void }) {
  const qs = TOPICS[topic];
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const submit = () => {
    if (picked === null) return;
    if (picked === qs[i].a) setScore((s) => s + 1);
    setTimeout(() => {
      if (i + 1 >= qs.length) { saveScore(topic, picked === qs[i].a ? score + 1 : score); setDone(true); }
      else { setI((x) => x + 1); setPicked(null); }
    }, 700);
  };

  if (done) return (
    <div className="gradient-bg grid min-h-[calc(100vh-3.5rem)] place-items-center p-6">
      <div className="glass max-w-md rounded-xl p-8 text-center">
        <Trophy className="mx-auto h-12 w-12 text-[color:var(--warning)]" />
        <h2 className="mt-3 text-2xl font-bold">{topic}</h2>
        <p className="mt-1 text-muted-foreground">You scored</p>
        <div className="my-4 text-5xl font-bold gradient-text">{score}/{qs.length}</div>
        <Button onClick={onExit}>Back to quizzes</Button>
      </div>
    </div>
  );

  const q = qs[i];
  return (
    <div className="gradient-bg min-h-[calc(100vh-3.5rem)] p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
          <button onClick={onExit} className="hover:text-foreground">← {topic}</button>
          <span>Question {i + 1} / {qs.length}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <motion.div className="h-full bg-primary" animate={{ width: `${((i + 1) / qs.length) * 100}%` }} />
        </div>
        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="glass mt-4 rounded-xl p-6">
          <h2 className="text-lg font-semibold">{q.q}</h2>
          <div className="mt-4 space-y-2">
            {q.opts.map((o, j) => {
              const isPicked = picked === j;
              const correct = picked !== null && j === q.a;
              const wrong = picked !== null && isPicked && j !== q.a;
              return (
                <button key={j} disabled={picked !== null} onClick={() => setPicked(j)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition ${
                    correct ? "border-[color:var(--success)] bg-[color:var(--success)]/15"
                      : wrong ? "border-destructive bg-destructive/15"
                      : isPicked ? "border-primary bg-primary/10"
                      : "border-border bg-card hover:border-primary/40"
                  }`}>
                  <span>{o}</span>
                  {correct && <CheckCircle2 className="h-4 w-4 text-[color:var(--success)]" />}
                  {wrong && <XCircle className="h-4 w-4 text-destructive" />}
                </button>
              );
            })}
          </div>
          <Button disabled={picked === null} onClick={submit} className="mt-4 w-full">
            {i + 1 === qs.length ? "Finish" : "Next"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
