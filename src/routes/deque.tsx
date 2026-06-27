import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/deque")({
  head: () => ({
    meta: [
      { title: "Deque Visualizer — DSALab" },
      { name: "description", content: "Double-ended queue: insert and remove from both ends." },
    ],
  }),
  component: DequePage,
});

type Cell = { id: number; value: number };
let idc = 1;

function DequePage() {
  const [d, setD] = useState<Cell[]>([10, 20, 30].map((v) => ({ id: idc++, value: v })));
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const snap = (a: Cell[]) => "[" + a.map((c) => c.value).join(", ") + "]";

  const n = () => {
    const x = parseInt(value); if (Number.isNaN(x)) { toast.error("Invalid Input"); return null; } return x;
  };
  const insertFront = () => { const v = n(); if (v === null) return; const before = snap(d); const next = [{ id: idc++, value: v }, ...d]; setD(next); setExp({ op: `Insert Front ${v}`, before, after: snap(next), time: "O(1)", space: "O(1)" }); addHistory("Deque", "insertFront", String(v)); };
  const insertRear = () => { const v = n(); if (v === null) return; const before = snap(d); const next = [...d, { id: idc++, value: v }]; setD(next); setExp({ op: `Insert Rear ${v}`, before, after: snap(next), time: "O(1)", space: "O(1)" }); addHistory("Deque", "insertRear", String(v)); };
  const removeFront = () => { if (!d.length) return toast.error("Deque is Empty"); const rm = d[0]; setExp({ op: `Delete Front ${rm.value}`, before: snap(d), after: snap(d.slice(1)), time: "O(1)", space: "O(1)" }); setD(d.slice(1)); addHistory("Deque", "deleteFront", String(rm.value)); };
  const removeRear = () => { if (!d.length) return toast.error("Deque is Empty"); const rm = d[d.length - 1]; setExp({ op: `Delete Rear ${rm.value}`, before: snap(d), after: snap(d.slice(0, -1)), time: "O(1)", space: "O(1)" }); setD(d.slice(0, -1)); addHistory("Deque", "deleteRear", String(rm.value)); };

  return (
    <VisualizerShell
      title="Deque Visualizer"
      description="Double-ended queue — insert and delete at both ends in O(1)."
      complexity={{ time: "O(1)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <div><Label className="text-xs">Value</Label><Input value={value} onChange={(e) => setValue(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={insertFront}>Insert Front</Button>
            <Button onClick={insertRear}>Insert Rear</Button>
            <Button variant="secondary" onClick={removeFront}>Delete Front</Button>
            <Button variant="secondary" onClick={removeRear}>Delete Rear</Button>
            <Button variant="outline" onClick={() => toast.info(`Front: ${d[0]?.value ?? "—"}`)}>Get Front</Button>
            <Button variant="outline" onClick={() => toast.info(`Rear: ${d[d.length - 1]?.value ?? "—"}`)}>Get Rear</Button>
            <Button variant="destructive" className="col-span-2" onClick={() => { setExp({ op: "Clear", before: snap(d), after: "[]", time: "O(1)", space: "O(1)" }); setD([]); addHistory("Deque", "clear"); }}>Clear</Button>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[280px] items-center justify-center gap-3">
          <div className="text-sm font-medium text-primary">⇄ front</div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AnimatePresence>
              {d.map((c) => (
                <motion.div key={c.id} layout
                  initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className="flex h-14 w-14 items-center justify-center rounded-md border border-border bg-card font-mono">{c.value}</motion.div>
              ))}
            </AnimatePresence>
            {d.length === 0 && <div className="text-sm text-muted-foreground">Empty</div>}
          </div>
          <div className="text-sm font-medium text-accent">rear ⇄</div>
        </div>
      }
      explanation={exp}
    />
  );
}
