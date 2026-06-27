import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/bst")({
  head: () => ({
    meta: [
      { title: "Binary Search Tree Visualizer — DSALab" },
      { name: "description", content: "BST insert, delete, search and traversals — animated SVG." },
    ],
  }),
  component: BSTPage,
});

type N = { v: number; l: N | null; r: N | null };
const ins = (n: N | null, v: number): N => n ? (v < n.v ? { ...n, l: ins(n.l, v) } : v > n.v ? { ...n, r: ins(n.r, v) } : n) : { v, l: null, r: null };
const minNode = (n: N): N => (n.l ? minNode(n.l) : n);
const del = (n: N | null, v: number): N | null => {
  if (!n) return null;
  if (v < n.v) return { ...n, l: del(n.l, v) };
  if (v > n.v) return { ...n, r: del(n.r, v) };
  if (!n.l) return n.r; if (!n.r) return n.l;
  const m = minNode(n.r);
  return { v: m.v, l: n.l, r: del(n.r, m.v) };
};
const find = (n: N | null, v: number): boolean => !!n && (n.v === v || find(v < n.v ? n.l : n.r, v));
const height = (n: N | null): number => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
const count = (n: N | null): number => (n ? 1 + count(n.l) + count(n.r) : 0);
const inorder = (n: N | null, a: number[] = []) => { if (n) { inorder(n.l, a); a.push(n.v); inorder(n.r, a); } return a; };
const preorder = (n: N | null, a: number[] = []) => { if (n) { a.push(n.v); preorder(n.l, a); preorder(n.r, a); } return a; };
const postorder = (n: N | null, a: number[] = []) => { if (n) { postorder(n.l, a); postorder(n.r, a); a.push(n.v); } return a; };
const levelorder = (root: N | null) => {
  const a: number[] = []; const q: N[] = root ? [root] : [];
  while (q.length) { const x = q.shift()!; a.push(x.v); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return a;
};

// layout using inorder index
function layout(root: N | null) {
  const positions: { v: number; x: number; y: number }[] = [];
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let i = 0;
  const STEP_X = 56, STEP_Y = 72, OFFSET_X = 40, OFFSET_Y = 40;
  const walk = (n: N | null, depth: number) => {
    if (!n) return;
    walk(n.l, depth + 1);
    const myX = OFFSET_X + i * STEP_X; const myY = OFFSET_Y + depth * STEP_Y;
    positions.push({ v: n.v, x: myX, y: myY });
    i++;
    walk(n.r, depth + 1);
  };
  walk(root, 0);
  // edges
  const map = new Map(positions.map((p) => [p.v, p]));
  const addEdges = (n: N | null) => {
    if (!n) return;
    const a = map.get(n.v)!;
    if (n.l) { const b = map.get(n.l.v)!; edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }); addEdges(n.l); }
    if (n.r) { const b = map.get(n.r.v)!; edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }); addEdges(n.r); }
  };
  addEdges(root);
  const width = Math.max(300, i * STEP_X + OFFSET_X * 2);
  const heightPx = Math.max(220, (height(root) + 1) * STEP_Y);
  return { positions, edges, width, heightPx };
}

function BSTPage() {
  const [root, setRoot] = useState<N | null>(() => [50, 30, 70, 20, 40, 60, 80].reduce<N | null>((acc, v) => ins(acc, v), null));
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const [highlight, setHighlight] = useState<number[]>([]);
  const snap = () => inorder(root).join(", ");

  const v = () => { const n = parseInt(value); if (Number.isNaN(n)) { toast.error("Invalid Input"); return null; } return n; };

  const insert = () => {
    const n = v(); if (n === null) return;
    const b = snap(); const next = ins(root, n); setRoot(next);
    setHighlight([n]); setTimeout(() => setHighlight([]), 700);
    setExp({ op: `Insert ${n}`, before: b, after: inorder(next).join(", "),
      process: ["Walk down comparing", "Insert as left/right child of leaf"], time: "O(log n) avg", space: "O(h)" });
    addHistory("BST", "insert", String(n));
  };
  const remove = () => {
    const n = v(); if (n === null) return;
    if (!find(root, n)) return toast.error("Node Not Found");
    const b = snap(); const next = del(root, n); setRoot(next);
    setExp({ op: `Delete ${n}`, before: b, after: inorder(next).join(", "),
      process: ["Locate node", "If two children, replace with inorder successor"], time: "O(log n) avg", space: "O(h)" });
    addHistory("BST", "delete", String(n));
  };
  const search = async () => {
    const n = v(); if (n === null) return;
    const path: number[] = []; let cur = root;
    while (cur) { path.push(cur.v); if (cur.v === n) break; cur = n < cur.v ? cur.l : cur.r; }
    for (const p of path) { setHighlight([p]); await new Promise((r) => setTimeout(r, 320)); }
    setTimeout(() => setHighlight([]), 600);
    const ok = cur !== null;
    if (!ok) toast.error("Node Not Found");
    setExp({ op: `Search ${n}`, before: snap(), after: ok ? "Found" : "Not found",
      process: [`Path: ${path.join(" → ")}`], time: "O(log n) avg", space: "O(1)" });
    addHistory("BST", "search", String(n));
  };
  const traverse = async (kind: "inorder" | "preorder" | "postorder" | "level") => {
    const seq = kind === "inorder" ? inorder(root) : kind === "preorder" ? preorder(root) : kind === "postorder" ? postorder(root) : levelorder(root);
    for (const x of seq) { setHighlight([x]); await new Promise((r) => setTimeout(r, 320)); }
    setTimeout(() => setHighlight([]), 500);
    setExp({ op: `${kind} traversal`, before: snap(), after: seq.join(" → "), time: "O(n)", space: "O(h)" });
    addHistory("BST", kind);
  };

  const { positions, edges, width, heightPx } = layout(root);

  return (
    <VisualizerShell
      title="Binary Search Tree"
      description="Left subtree < node < right subtree. Average O(log n) operations."
      complexity={{ time: "O(log n) avg", space: "O(n)" }}
      controls={
        <div className="space-y-3">
          <div><Label className="text-xs">Value</Label><Input value={value} onChange={(e) => setValue(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={insert}>Insert</Button>
            <Button size="sm" variant="secondary" onClick={remove}>Delete</Button>
            <Button size="sm" variant="outline" onClick={search}>Search</Button>
            <Button size="sm" variant="outline" onClick={() => toast.info(root ? `Min: ${minNode(root).v}` : "Empty")}>Min</Button>
            <Button size="sm" variant="outline" onClick={() => { let c = root; while (c?.r) c = c.r; toast.info(c ? `Max: ${c.v}` : "Empty"); }}>Max</Button>
            <Button size="sm" variant="outline" onClick={() => toast.info(`Height: ${height(root)}`)}>Height</Button>
            <Button size="sm" variant="outline" onClick={() => toast.info(`Count: ${count(root)}`)}>Count</Button>
            <Button size="sm" variant="destructive" onClick={() => { setExp({ op: "Clear", before: snap(), after: "—", time: "O(1)", space: "O(1)" }); setRoot(null); addHistory("BST", "clear"); }}>Clear</Button>
          </div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Traversals</div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onClick={() => traverse("inorder")}>Inorder</Button>
            <Button size="sm" variant="outline" onClick={() => traverse("preorder")}>Preorder</Button>
            <Button size="sm" variant="outline" onClick={() => traverse("postorder")}>Postorder</Button>
            <Button size="sm" variant="outline" onClick={() => traverse("level")}>Level</Button>
          </div>
        </div>
      }
      canvas={
        <div className="overflow-auto">
          {root ? (
            <svg width={width} height={heightPx} className="mx-auto">
              {edges.map((e, i) => (
                <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="var(--color-border)" strokeWidth={1.5} />
              ))}
              {positions.map((p) => {
                const hl = highlight.includes(p.v);
                return (
                  <g key={p.v}>
                    <motion.circle cx={p.x} cy={p.y} r={20}
                      fill={hl ? "var(--color-highlight)" : "var(--color-card)"}
                      stroke={hl ? "var(--color-highlight)" : "var(--color-primary)"} strokeWidth={2}
                      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} />
                    <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-foreground font-mono text-sm">{p.v}</text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="grid h-full place-items-center text-sm text-muted-foreground">Tree is empty.</div>
          )}
        </div>
      }
      explanation={exp}
    />
  );
}
