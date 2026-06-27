import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/stack")({
  head: () => ({
    meta: [
      { title: "Stack Visualizer — DSALab" },
      { name: "description", content: "Push, pop, peek — LIFO stack visualized with animations." },
    ],
  }),
  component: StackPage,
});

const CAP = 10;
type Cell = { id: number; value: number };
let idc = 1;

function StackPage() {
  const [stk, setStk] = useState<Cell[]>([10, 20, 30].map((v) => ({ id: idc++, value: v })));
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const [flash, setFlash] = useState<number | null>(null);

  const snap = (s: Cell[]) => "[" + s.map((c) => c.value).join(", ") + "] top→right";

  const push = () => {
    const n = parseInt(value);
    if (Number.isNaN(n)) return toast.error("Invalid Input");
    if (stk.length >= CAP) return toast.error("Stack Overflow");
    const before = snap(stk);
    const cell = { id: idc++, value: n };
    setStk((s) => [...s, cell]);
    setFlash(cell.id);
    setTimeout(() => setFlash(null), 600);
    setExp({ op: `Push ${n}`, before, after: snap([...stk, cell]),
      process: ["Place new element on top", "Increment top pointer"], time: "O(1)", space: "O(1)" });
    addHistory("Stack", "push", String(n));
  };
  const pop = () => {
    if (!stk.length) return toast.error("Stack Underflow");
    const top = stk[stk.length - 1];
    const before = snap(stk);
    const next = stk.slice(0, -1);
    setStk(next);
    setExp({ op: `Pop ${top.value}`, before, after: snap(next),
      process: ["Read top element", "Decrement top pointer"], time: "O(1)", space: "O(1)" });
    addHistory("Stack", "pop", String(top.value));
  };
  const peek = () => {
    if (!stk.length) return toast.error("Stack is Empty");
    const top = stk[stk.length - 1];
    setFlash(top.id);
    setTimeout(() => setFlash(null), 700);
    setExp({ op: "Peek", before: snap(stk), after: `Top = ${top.value}`, time: "O(1)", space: "O(1)" });
    addHistory("Stack", "peek", String(top.value));
  };
  const clear = () => {
    setExp({ op: "Clear", before: snap(stk), after: "[]", time: "O(1)", space: "O(1)" });
    setStk([]); addHistory("Stack", "clear");
  };

  return (
    <VisualizerShell
      title="Stack Visualizer"
      description="LIFO (Last In, First Out). Push to top, pop from top."
      complexity={{ time: "O(1)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Value</Label>
            <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 99" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={push}>Push</Button>
            <Button variant="secondary" onClick={pop}>Pop</Button>
            <Button variant="outline" onClick={peek}>Peek</Button>
            <Button variant="outline" onClick={() => toast.info(`Size: ${stk.length}`)}>Size</Button>
            <Button variant="outline" onClick={() => toast.info(stk.length === 0 ? "Empty" : "Not empty")}>isEmpty</Button>
            <Button variant="destructive" onClick={clear}>Clear</Button>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs">
            <div>Top: <span className="font-mono">{stk.length ? stk[stk.length - 1].value : "—"}</span></div>
            <div>Size: <span className="font-mono">{stk.length}</span> / {CAP}</div>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[320px] items-end justify-center gap-6">
          <div className="flex flex-col-reverse items-center gap-1.5">
            <AnimatePresence>
              {stk.map((c, i) => (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: -40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={`flex h-12 w-44 items-center justify-center rounded-md border font-mono text-base ${
                    flash === c.id
                      ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/20"
                      : i === stk.length - 1
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-card"
                  }`}
                >
                  {c.value}
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="mt-2 h-1 w-52 rounded bg-border" />
            <div className="text-xs text-muted-foreground">base</div>
          </div>
          <div className="flex h-full flex-col items-start justify-end text-xs">
            <div className="mb-2 rounded bg-primary/15 px-2 py-0.5 text-primary">← top</div>
          </div>
        </div>
      }
      explanation={exp}
    />
  );
}
