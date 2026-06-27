import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/array")({
  head: () => ({
    meta: [
      { title: "Array Visualizer — DSALab" },
      { name: "description", content: "Insert, delete, search, sort and reverse arrays with animated steps." },
    ],
  }),
  component: ArrayPage,
});

type Cell = { id: number; value: number };
let idc = 1;
const mk = (v: number): Cell => ({ id: idc++, value: v });

function ArrayPage() {
  const [arr, setArr] = useState<Cell[]>([10, 20, 30, 40].map(mk));
  const [value, setValue] = useState("");
  const [position, setPosition] = useState("");
  const [highlight, setHighlight] = useState<number[]>([]);
  const [exp, setExp] = useState<Explanation | null>(null);

  const v = () => {
    const n = parseInt(value);
    if (Number.isNaN(n)) {
      toast.error("Invalid Input — enter a number");
      return null;
    }
    return n;
  };
  const p = (max: number) => {
    const n = parseInt(position);
    if (Number.isNaN(n) || n < 0 || n > max) {
      toast.error(`Invalid Position (0…${max})`);
      return null;
    }
    return n;
  };
  const snap = (a: Cell[]) => "[" + a.map((c) => c.value).join(", ") + "]";

  const log = (op: string, e: Explanation) => {
    setExp(e);
    addHistory("Array", op, snap(arr));
  };

  const insertAt = (idx: number) => {
    const n = v(); if (n === null) return;
    const before = snap(arr);
    const next = [...arr.slice(0, idx), mk(n), ...arr.slice(idx)];
    setArr(next);
    setHighlight([next[idx].id]);
    setTimeout(() => setHighlight([]), 800);
    log(`insert@${idx}`, { op: `Insert ${n} at ${idx}`, before, after: snap(next), process: [
      `Shift elements at index ${idx} onwards to the right`, `Place ${n} at index ${idx}`,
    ], time: "O(n)", space: "O(1)" });
  };
  const deleteAt = (idx: number) => {
    if (!arr.length) return toast.error("Array is Empty");
    if (idx < 0 || idx >= arr.length) return toast.error("Invalid Position");
    const before = snap(arr);
    const removed = arr[idx].value;
    const next = arr.filter((_, i) => i !== idx);
    setArr(next);
    log(`delete@${idx}`, { op: `Delete ${removed} from ${idx}`, before, after: snap(next), process: [
      `Remove element at index ${idx}`, `Shift remaining elements left`,
    ], time: "O(n)", space: "O(1)" });
  };
  const update = () => {
    const n = v(); if (n === null) return;
    const idx = p(arr.length - 1); if (idx === null) return;
    const before = snap(arr);
    const next = arr.map((c, i) => (i === idx ? { ...c, value: n } : c));
    setArr(next); setHighlight([next[idx].id]); setTimeout(() => setHighlight([]), 800);
    log("update", { op: `Update [${idx}] = ${n}`, before, after: snap(next), time: "O(1)", space: "O(1)" });
  };
  const search = async () => {
    const n = v(); if (n === null) return;
    const before = snap(arr);
    let found = -1;
    for (let i = 0; i < arr.length; i++) {
      setHighlight([arr[i].id]);
      await new Promise((r) => setTimeout(r, 280));
      if (arr[i].value === n) { found = i; break; }
    }
    if (found < 0) { toast.error("Node Not Found"); setHighlight([]); }
    log("search", { op: `Linear Search ${n}`, before, after: found >= 0 ? `Found at ${found}` : "Not found",
      process: [`Compare each element with ${n}`], time: "O(n)", space: "O(1)" });
    setTimeout(() => setHighlight([]), 800);
  };
  const sortArr = async () => {
    const before = snap(arr);
    const a = [...arr];
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < a.length - i - 1; j++) {
        setHighlight([a[j].id, a[j + 1].id]);
        await new Promise((r) => setTimeout(r, 180));
        if (a[j].value > a[j + 1].value) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          setArr([...a]);
        }
      }
    }
    setHighlight([]);
    log("sort", { op: "Bubble Sort ascending", before, after: snap(a),
      process: ["Repeatedly compare adjacent pairs and swap if out of order"], time: "O(n²)", space: "O(1)" });
  };
  const reverse = () => {
    const before = snap(arr);
    const next = [...arr].reverse();
    setArr(next);
    log("reverse", { op: "Reverse", before, after: snap(next), time: "O(n)", space: "O(1)" });
  };
  const traverse = async () => {
    for (const c of arr) {
      setHighlight([c.id]);
      await new Promise((r) => setTimeout(r, 220));
    }
    setHighlight([]);
    log("traverse", { op: "Traverse", before: snap(arr), after: snap(arr), time: "O(n)", space: "O(1)" });
  };
  const clear = () => { setArr([]); log("clear", { op: "Clear", before: snap(arr), after: "[]", time: "O(1)", space: "O(1)" }); };

  return (
    <VisualizerShell
      title="Array Visualizer"
      description="Contiguous, index-based storage. Insert and delete shift elements."
      complexity={{ time: "O(n)", space: "O(1)" }}
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Value</Label>
              <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 42" />
            </div>
            <div>
              <Label className="text-xs">Position</Label>
              <Input value={position} onChange={(e) => setPosition(e.target.value)} placeholder={`0…${arr.length}`} />
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Insert</div>
            <div className="grid grid-cols-3 gap-2">
              <Button size="sm" onClick={() => insertAt(0)}>Begin</Button>
              <Button size="sm" onClick={() => insertAt(arr.length)}>End</Button>
              <Button size="sm" onClick={() => { const i = p(arr.length); if (i !== null) insertAt(i); }}>At</Button>
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delete</div>
            <div className="grid grid-cols-3 gap-2">
              <Button size="sm" variant="secondary" onClick={() => deleteAt(0)}>Begin</Button>
              <Button size="sm" variant="secondary" onClick={() => deleteAt(arr.length - 1)}>End</Button>
              <Button size="sm" variant="secondary" onClick={() => { const i = p(arr.length - 1); if (i !== null) deleteAt(i); }}>At</Button>
            </div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Other</div>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" onClick={update}>Update</Button>
              <Button size="sm" variant="outline" onClick={search}>Search</Button>
              <Button size="sm" variant="outline" onClick={traverse}>Traverse</Button>
              <Button size="sm" variant="outline" onClick={reverse}>Reverse</Button>
              <Button size="sm" variant="outline" onClick={sortArr}>Sort</Button>
              <Button size="sm" variant="destructive" onClick={clear}>Clear</Button>
            </div>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs">
            <div>Size: <span className="font-mono">{arr.length}</span></div>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[280px] flex-wrap items-center justify-center gap-2">
          <AnimatePresence>
            {arr.map((c, i) => (
              <motion.div
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.5, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: 20 }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                className={`relative flex h-16 w-16 items-center justify-center rounded-lg border text-lg font-semibold font-mono transition-colors ${
                  highlight.includes(c.id)
                    ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/20"
                    : "border-border bg-card"
                }`}
              >
                {c.value}
                <span className="absolute -bottom-5 text-[10px] text-muted-foreground">[{i}]</span>
              </motion.div>
            ))}
          </AnimatePresence>
          {arr.length === 0 && <div className="text-sm text-muted-foreground">Array is empty.</div>}
        </div>
      }
      explanation={exp}
    />
  );
}
