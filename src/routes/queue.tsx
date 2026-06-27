import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/queue")({
  head: () => ({
    meta: [
      { title: "Queue Visualizer — DSALab" },
      { name: "description", content: "FIFO queue: enqueue, dequeue, front and rear visualized." },
    ],
  }),
  component: QueuePage,
});

type Cell = { id: number; value: number };
let idc = 1;

function QueuePage() {
  const [q, setQ] = useState<Cell[]>([10, 20, 30].map((v) => ({ id: idc++, value: v })));
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const snap = (a: Cell[]) => "front → [" + a.map((c) => c.value).join(", ") + "] ← rear";

  const enqueue = () => {
    const n = parseInt(value);
    if (Number.isNaN(n)) return toast.error("Invalid Input");
    const cell = { id: idc++, value: n };
    const before = snap(q);
    setQ((x) => [...x, cell]); setFlash(cell.id); setTimeout(() => setFlash(null), 600);
    setExp({ op: `Enqueue ${n}`, before, after: snap([...q, cell]),
      process: ["Add element at rear"], time: "O(1)", space: "O(1)" });
    addHistory("Queue", "enqueue", String(n));
  };
  const dequeue = () => {
    if (!q.length) return toast.error("Queue is Empty");
    const front = q[0];
    setExp({ op: `Dequeue ${front.value}`, before: snap(q), after: snap(q.slice(1)),
      process: ["Remove element from front"], time: "O(1)", space: "O(1)" });
    setQ((x) => x.slice(1));
    addHistory("Queue", "dequeue", String(front.value));
  };

  return (
    <VisualizerShell
      title="Queue Visualizer"
      description="FIFO (First In, First Out). Enqueue at rear, dequeue from front."
      complexity={{ time: "O(1)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Value</Label>
            <Input value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={enqueue}>Enqueue</Button>
            <Button variant="secondary" onClick={dequeue}>Dequeue</Button>
            <Button variant="outline" onClick={() => toast.info(`Front: ${q[0]?.value ?? "—"}`)}>Front</Button>
            <Button variant="outline" onClick={() => toast.info(`Rear: ${q[q.length - 1]?.value ?? "—"}`)}>Rear</Button>
            <Button variant="outline" onClick={() => toast.info(`Size: ${q.length}`)}>Size</Button>
            <Button variant="destructive" onClick={() => { setExp({ op: "Clear", before: snap(q), after: "—", time: "O(1)", space: "O(1)" }); setQ([]); addHistory("Queue", "clear"); }}>Clear</Button>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[280px] items-center justify-center gap-3">
          <div className="text-sm font-medium text-primary">front →</div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AnimatePresence>
              {q.map((c) => (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={`flex h-14 w-14 items-center justify-center rounded-md border font-mono ${
                    flash === c.id ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/20" : "border-border bg-card"
                  }`}
                >
                  {c.value}
                </motion.div>
              ))}
            </AnimatePresence>
            {q.length === 0 && <div className="text-sm text-muted-foreground">Queue is empty.</div>}
          </div>
          <div className="text-sm font-medium text-accent">← rear</div>
        </div>
      }
      explanation={exp}
    />
  );
}
