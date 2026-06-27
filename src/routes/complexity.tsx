import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/complexity")({
  head: () => ({
    meta: [
      { title: "Complexity Cheatsheet — DSALab" },
      { name: "description", content: "Big-O time and space complexity for common data structures and algorithms." },
    ],
  }),
  component: ComplexityPage,
});

const DS_ROWS = [
  ["Array", "O(1)", "O(n)", "O(n)", "O(n)", "O(n)"],
  ["Linked List", "O(n)", "O(n)", "O(1)*", "O(1)*", "O(n)"],
  ["Stack", "O(n)", "O(n)", "O(1)", "O(1)", "O(n)"],
  ["Queue", "O(n)", "O(n)", "O(1)", "O(1)", "O(n)"],
  ["Hash Table", "—", "O(1) avg", "O(1) avg", "O(1) avg", "O(n)"],
  ["BST (balanced)", "O(log n)", "O(log n)", "O(log n)", "O(log n)", "O(n)"],
  ["BST (worst)", "O(n)", "O(n)", "O(n)", "O(n)", "O(n)"],
  ["Heap", "O(1) min/max", "O(n)", "O(log n)", "O(log n)", "O(n)"],
  ["Graph (adj. list)", "—", "O(V+E) BFS/DFS", "O(1)", "O(V+E)", "O(V+E)"],
];

const ALGO_ROWS = [
  ["Bubble Sort", "O(n)", "O(n²)", "O(n²)", "O(1)"],
  ["Selection Sort", "O(n²)", "O(n²)", "O(n²)", "O(1)"],
  ["Insertion Sort", "O(n)", "O(n²)", "O(n²)", "O(1)"],
  ["Merge Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)"],
  ["Quick Sort", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)"],
  ["Heap Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)"],
  ["Linear Search", "O(1)", "O(n)", "O(n)", "O(1)"],
  ["Binary Search", "O(1)", "O(log n)", "O(log n)", "O(1)"],
];

function ComplexityPage() {
  return (
    <div className="gradient-bg min-h-[calc(100vh-3.5rem)] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Complexity Cheatsheet</h1>
          <p className="mt-1 text-sm text-muted-foreground">Quick reference for time and space costs.</p>
        </header>

        <section className="glass overflow-hidden rounded-xl">
          <h2 className="border-b border-border bg-card/60 p-4 text-sm font-semibold uppercase tracking-wider">Data Structures</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-card/40">
                <tr className="text-left">
                  {["Structure", "Access", "Search", "Insert", "Delete", "Space"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DS_ROWS.map((row, i) => (
                  <tr key={i} className="border-t border-border/60 odd:bg-card/20">
                    {row.map((c, j) => (
                      <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold" : "font-mono text-primary"}`}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-border/60 p-3 text-xs text-muted-foreground">* with reference to the node</p>
        </section>

        <section className="glass overflow-hidden rounded-xl">
          <h2 className="border-b border-border bg-card/60 p-4 text-sm font-semibold uppercase tracking-wider">Algorithms</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-card/40">
                <tr className="text-left">
                  {["Algorithm", "Best", "Average", "Worst", "Space"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALGO_ROWS.map((row, i) => (
                  <tr key={i} className="border-t border-border/60 odd:bg-card/20">
                    {row.map((c, j) => (
                      <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold" : "font-mono text-accent"}`}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
