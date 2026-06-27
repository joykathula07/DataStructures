import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/heap")({
  head: () => ({
    meta: [
      { title: "Heap Visualizer — DSALab" },
      { name: "description", content: "Min and Max heaps: insert, deleteRoot, buildHeap with animated swaps." },
    ],
  }),
  component: HeapPage,
});

const cmp = (kind: "min" | "max") => (a: number, b: number) => kind === "min" ? a < b : a > b;

function siftUp(arr: number[], i: number, kind: "min" | "max") {
  const less = cmp(kind);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (less(arr[i], arr[p])) { [arr[i], arr[p]] = [arr[p], arr[i]]; i = p; } else break;
  }
}
function siftDown(arr: number[], i: number, kind: "min" | "max") {
  const less = cmp(kind);
  const n = arr.length;
  while (true) {
    const l = 2 * i + 1, r = 2 * i + 2; let best = i;
    if (l < n && less(arr[l], arr[best])) best = l;
    if (r < n && less(arr[r], arr[best])) best = r;
    if (best !== i) { [arr[i], arr[best]] = [arr[best], arr[i]]; i = best; } else break;
  }
}

function HeapPage() {
  const [kind, setKind] = useState<"min" | "max">("min");
  const [heap, setHeap] = useState<number[]>([5, 10, 8, 15, 20]);
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const [hl, setHl] = useState<number[]>([]);
  const snap = (a: number[]) => "[" + a.join(", ") + "]";

  const insert = () => {
    const n = parseInt(value); if (Number.isNaN(n)) return toast.error("Invalid Input");
    const before = snap(heap); const next = [...heap, n]; siftUp(next, next.length - 1, kind); setHeap(next);
    setHl([next.indexOf(n)]); setTimeout(() => setHl([]), 700);
    setExp({ op: `Insert ${n}`, before, after: snap(next), process: ["Append at end", "Sift up against parent"], time: "O(log n)", space: "O(1)" });
    addHistory("Heap", `${kind}:insert`, String(n));
  };
  const deleteRoot = () => {
    if (!heap.length) return toast.error("Heap is Empty");
    const root = heap[0]; const before = snap(heap);
    const next = [...heap]; const last = next.pop()!;
    if (next.length) { next[0] = last; siftDown(next, 0, kind); }
    setHeap(next);
    setExp({ op: `Delete root ${root}`, before, after: snap(next),
      process: ["Move last element to root", "Sift down against smaller/larger child"], time: "O(log n)", space: "O(1)" });
    addHistory("Heap", `${kind}:deleteRoot`, String(root));
  };
  const build = () => {
    const before = snap(heap); const next = [...heap];
    for (let i = (next.length >> 1) - 1; i >= 0; i--) siftDown(next, i, kind);
    setHeap(next);
    setExp({ op: "Build Heap", before, after: snap(next), process: ["Heapify from last non-leaf down to root"], time: "O(n)", space: "O(1)" });
    addHistory("Heap", `${kind}:build`);
  };

  // tree layout: level/index
  const positions = heap.map((v, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const idxInLevel = i - (2 ** level - 1);
    const count = 2 ** level;
    const width = 600;
    const x = ((idxInLevel + 0.5) / count) * width + 30;
    const y = 40 + level * 70;
    return { v, x, y, i };
  });
  const edges = heap.map((_, i) => {
    if (i === 0) return null;
    const p = (i - 1) >> 1;
    return { from: positions[p], to: positions[i] };
  }).filter(Boolean) as { from: typeof positions[number]; to: typeof positions[number] }[];

  return (
    <VisualizerShell
      title="Heap Visualizer"
      description="Complete binary tree backed by an array. Min/Max heap property maintained via sift up/down."
      complexity={{ time: "O(log n)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <Tabs value={kind} onValueChange={(v) => setKind(v as "min" | "max")}>
            <TabsList>
              <TabsTrigger value="min">Min Heap</TabsTrigger>
              <TabsTrigger value="max">Max Heap</TabsTrigger>
            </TabsList>
          </Tabs>
          <div><Label className="text-xs">Value</Label><Input value={value} onChange={(e) => setValue(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={insert}>Insert</Button>
            <Button variant="secondary" onClick={deleteRoot}>Delete Root</Button>
            <Button variant="outline" onClick={build}>Heapify</Button>
            <Button variant="destructive" onClick={() => { setExp({ op: "Clear", before: snap(heap), after: "[]", time: "O(1)", space: "O(1)" }); setHeap([]); addHistory("Heap", "clear"); }}>Clear</Button>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs font-mono break-all">{snap(heap)}</div>
        </div>
      }
      canvas={
        <div className="overflow-auto">
          <svg width={Math.max(640, 60 * heap.length)} height={Math.max(220, ((Math.floor(Math.log2(heap.length || 1))) + 1) * 80)} className="mx-auto">
            {edges.map((e, i) => (
              <line key={i} x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y} stroke="var(--color-border)" strokeWidth={1.5} />
            ))}
            {positions.map((p) => (
              <g key={p.i}>
                <motion.circle cx={p.x} cy={p.y} r={20}
                  fill={hl.includes(p.i) ? "var(--color-highlight)" : "var(--color-card)"}
                  stroke="var(--color-primary)" strokeWidth={2}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} />
                <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-foreground font-mono text-sm">{p.v}</text>
              </g>
            ))}
            {heap.length === 0 && <text x={300} y={100} textAnchor="middle" className="fill-muted-foreground text-sm">Empty</text>}
          </svg>
        </div>
      }
      explanation={exp}
    />
  );
}
