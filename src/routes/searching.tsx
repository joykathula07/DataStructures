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

export const Route = createFileRoute("/searching")({
  head: () => ({
    meta: [
      { title: "Searching Visualizer — DSALab" },
      { name: "description", content: "Linear and binary search step-by-step on user input." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const [arr, setArr] = useState<number[]>([3, 7, 11, 15, 22, 28, 35, 42, 50, 61]);
  const [target, setTarget] = useState("");
  const [arrInput, setArrInput] = useState("3,7,11,15,22,28,35,42,50,61");
  const [hl, setHl] = useState<number[]>([]);
  const [mid, setMid] = useState<number | null>(null);
  const [bounds, setBounds] = useState<{ l: number; r: number } | null>(null);
  const [exp, setExp] = useState<Explanation | null>(null);
  const [kind, setKind] = useState<"linear" | "binary">("linear");

  const applyArr = () => {
    const parts = arrInput.split(",").map((s) => parseInt(s.trim())).filter((n) => !Number.isNaN(n));
    setArr(kind === "binary" ? [...parts].sort((a, b) => a - b) : parts);
  };

  const linear = async () => {
    const t = parseInt(target); if (Number.isNaN(t)) return toast.error("Invalid Input");
    setBounds(null); setMid(null); let found = -1;
    for (let i = 0; i < arr.length; i++) {
      setHl([i]); await new Promise((r) => setTimeout(r, 300));
      if (arr[i] === t) { found = i; break; }
    }
    if (found < 0) toast.error("Not found");
    setExp({ op: `Linear Search ${t}`, after: found < 0 ? "Not found" : `Index ${found}`,
      process: ["Compare each element until match or end"], time: "O(n)", space: "O(1)" });
    addHistory("Searching", "linear", String(t));
  };
  const binary = async () => {
    const t = parseInt(target); if (Number.isNaN(t)) return toast.error("Invalid Input");
    const sorted = [...arr].sort((a, b) => a - b); setArr(sorted);
    let l = 0, r = sorted.length - 1, steps: string[] = [], found = -1;
    while (l <= r) {
      const m = (l + r) >> 1;
      setBounds({ l, r }); setMid(m); setHl([m]);
      steps.push(`l=${l} r=${r} mid=${m} val=${sorted[m]}`);
      await new Promise((res) => setTimeout(res, 600));
      if (sorted[m] === t) { found = m; break; }
      if (sorted[m] < t) l = m + 1; else r = m - 1;
    }
    if (found < 0) toast.error("Not found");
    setExp({ op: `Binary Search ${t}`, after: found < 0 ? "Not found" : `Index ${found}`,
      process: steps, time: "O(log n)", space: "O(1)" });
    addHistory("Searching", "binary", String(t));
  };

  return (
    <VisualizerShell
      title="Searching Visualizer"
      description="Linear scans every element; binary halves the range on a sorted array."
      complexity={{ time: kind === "binary" ? "O(log n)" : "O(n)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <Tabs value={kind} onValueChange={(v) => setKind(v as "linear" | "binary")}>
            <TabsList><TabsTrigger value="linear">Linear</TabsTrigger><TabsTrigger value="binary">Binary</TabsTrigger></TabsList>
          </Tabs>
          <div><Label className="text-xs">Array (csv)</Label>
            <div className="flex gap-2">
              <Input value={arrInput} onChange={(e) => setArrInput(e.target.value)} />
              <Button variant="outline" size="sm" onClick={applyArr}>Set</Button>
            </div>
          </div>
          <div><Label className="text-xs">Target</Label><Input value={target} onChange={(e) => setTarget(e.target.value)} /></div>
          <Button onClick={kind === "linear" ? linear : binary} className="w-full">Run {kind}</Button>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[260px] flex-wrap items-center justify-center gap-2">
          {arr.map((v, i) => {
            const inRange = bounds && i >= bounds.l && i <= bounds.r;
            const isMid = mid === i;
            const high = hl.includes(i);
            return (
              <motion.div key={i} layout
                animate={{ y: high ? -6 : 0 }}
                className={`flex h-14 w-14 flex-col items-center justify-center rounded-md border font-mono text-sm transition-colors ${
                  high ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/25"
                    : isMid ? "border-primary bg-primary/15"
                    : inRange ? "border-accent/60 bg-accent/10"
                    : "border-border bg-card"
                }`}>
                <span>{v}</span>
                <span className="text-[10px] text-muted-foreground">{i}</span>
              </motion.div>
            );
          })}
        </div>
      }
      explanation={exp}
    />
  );
}
