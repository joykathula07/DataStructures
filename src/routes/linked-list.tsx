import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/linked-list")({
  head: () => ({
    meta: [
      { title: "Linked List Visualizer — DSALab" },
      { name: "description", content: "Singly, Doubly, and Circular linked list operations animated." },
    ],
  }),
  component: LLPage,
});

type Node = { id: number; value: number };
let idc = 1;

function useLL(initial: number[]) {
  const [nodes, setNodes] = useState<Node[]>(initial.map((v) => ({ id: idc++, value: v })));
  const [highlight, setHighlight] = useState<number[]>([]);
  return { nodes, setNodes, highlight, setHighlight };
}

function LLPage() {
  return (
    <div className="gradient-bg min-h-[calc(100vh-3.5rem)] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Linked List Visualizer</h1>
          <p className="mt-1 text-sm text-muted-foreground">Three variants: singly, doubly, and circular.</p>
        </header>
        <Tabs defaultValue="singly">
          <TabsList>
            <TabsTrigger value="singly">Singly</TabsTrigger>
            <TabsTrigger value="doubly">Doubly</TabsTrigger>
            <TabsTrigger value="circular">Circular</TabsTrigger>
          </TabsList>
          <TabsContent value="singly"><Variant kind="singly" /></TabsContent>
          <TabsContent value="doubly"><Variant kind="doubly" /></TabsContent>
          <TabsContent value="circular"><Variant kind="circular" /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function Variant({ kind }: { kind: "singly" | "doubly" | "circular" }) {
  const { nodes, setNodes, highlight, setHighlight } = useLL([10, 20, 30]);
  const [value, setValue] = useState("");
  const [position, setPosition] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const snap = (a: Node[]) => a.map((n) => `[${n.value}]`).join(kind === "doubly" ? " ⇄ " : " → ") + (kind === "circular" && a.length ? " ↺" : kind !== "circular" ? " → NULL" : "");

  const v = () => { const n = parseInt(value); if (Number.isNaN(n)) { toast.error("Invalid Input"); return null; } return n; };
  const log = (op: string, before: string, after: string, process: string[], time = "O(n)") => {
    setExp({ op, before, after, process, time, space: "O(1)" });
    addHistory("Linked List", `${kind}:${op}`);
  };

  const insertBegin = () => { const n = v(); if (n === null) return; const b = snap(nodes); const next = [{ id: idc++, value: n }, ...nodes]; setNodes(next); log(`Insert Begin ${n}`, b, snap(next), ["Create new node", "Point new node next to head", "Update head"], "O(1)"); };
  const insertEnd = () => { const n = v(); if (n === null) return; const b = snap(nodes); const next = [...nodes, { id: idc++, value: n }]; setNodes(next); log(`Insert End ${n}`, b, snap(next), ["Traverse to last node", "Set last.next = new node"], "O(n)"); };
  const insertAt = () => {
    const n = v(); if (n === null) return;
    const idx = parseInt(position);
    if (Number.isNaN(idx) || idx < 0 || idx > nodes.length) return toast.error("Invalid Position");
    const b = snap(nodes); const next = [...nodes.slice(0, idx), { id: idc++, value: n }, ...nodes.slice(idx)];
    setNodes(next); log(`Insert ${n} at ${idx}`, b, snap(next), ["Walk to prev node", "Rewire pointers"]);
  };
  const deleteBegin = () => { if (!nodes.length) return toast.error("List is Empty"); const b = snap(nodes); setNodes(nodes.slice(1)); log("Delete Begin", b, snap(nodes.slice(1)), ["Set head = head.next"], "O(1)"); };
  const deleteEnd = () => { if (!nodes.length) return toast.error("List is Empty"); const b = snap(nodes); setNodes(nodes.slice(0, -1)); log("Delete End", b, snap(nodes.slice(0, -1)), ["Traverse to second-last", "Set its next = NULL"]); };
  const deleteAt = () => {
    const idx = parseInt(position);
    if (Number.isNaN(idx) || idx < 0 || idx >= nodes.length) return toast.error("Invalid Position");
    const b = snap(nodes); const next = nodes.filter((_, i) => i !== idx); setNodes(next); log(`Delete @${idx}`, b, snap(next), ["Walk to prev", "Bypass deleted node"]);
  };
  const search = async () => {
    const n = v(); if (n === null) return;
    let found = -1;
    for (let i = 0; i < nodes.length; i++) {
      setHighlight([nodes[i].id]); await new Promise((r) => setTimeout(r, 280));
      if (nodes[i].value === n) { found = i; break; }
    }
    if (found < 0) toast.error("Node Not Found");
    setTimeout(() => setHighlight([]), 600);
    log(`Search ${n}`, snap(nodes), found < 0 ? "Not found" : `Found at ${found}`, ["Walk from head, compare values"]);
  };
  const reverse = () => { const b = snap(nodes); const next = [...nodes].reverse(); setNodes(next); log("Reverse", b, snap(next), ["Iteratively flip each next pointer"]); };
  const traverse = async () => { for (const c of nodes) { setHighlight([c.id]); await new Promise((r) => setTimeout(r, 240)); } setHighlight([]); log("Traverse", snap(nodes), snap(nodes), ["Visit each node from head"]); };
  const count = () => { toast.info(`Count: ${nodes.length}`); log("Count", snap(nodes), `${nodes.length}`, ["Walk and increment counter"]); };

  return (
    <VisualizerShell
      title=""
      description=""
      complexity={{ time: "O(n)", space: "O(1)" }}
      controls={
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div><Label className="text-xs">Value</Label><Input value={value} onChange={(e) => setValue(e.target.value)} /></div>
            <div><Label className="text-xs">Position</Label><Input value={position} onChange={(e) => setPosition(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={insertBegin}>Insert Begin</Button>
            <Button size="sm" onClick={insertEnd}>Insert End</Button>
            <Button size="sm" onClick={insertAt}>Insert @Pos</Button>
            <Button size="sm" variant="secondary" onClick={deleteBegin}>Delete Begin</Button>
            <Button size="sm" variant="secondary" onClick={deleteEnd}>Delete End</Button>
            <Button size="sm" variant="secondary" onClick={deleteAt}>Delete @Pos</Button>
            <Button size="sm" variant="outline" onClick={search}>Search</Button>
            <Button size="sm" variant="outline" onClick={traverse}>Traverse</Button>
            <Button size="sm" variant="outline" onClick={reverse}>Reverse</Button>
            <Button size="sm" variant="outline" onClick={count}>Count</Button>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[260px] flex-wrap items-center justify-center gap-2">
          {kind === "doubly" && nodes.length > 0 && <span className="font-mono text-muted-foreground">NULL ←</span>}
          <AnimatePresence>
            {nodes.map((c, i) => (
              <div key={c.id} className="flex items-center gap-2">
                <motion.div layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={`flex h-14 min-w-[64px] items-center justify-center rounded-md border px-3 font-mono ${
                    highlight.includes(c.id) ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/20" : "border-border bg-card"
                  }`}>
                  {c.value}
                </motion.div>
                {i < nodes.length - 1 && (
                  <span className="text-muted-foreground">{kind === "doubly" ? "⇄" : "→"}</span>
                )}
              </div>
            ))}
          </AnimatePresence>
          {nodes.length > 0 && kind === "singly" && <span className="font-mono text-muted-foreground">→ NULL</span>}
          {nodes.length > 0 && kind === "doubly" && <span className="font-mono text-muted-foreground">→ NULL</span>}
          {nodes.length > 0 && kind === "circular" && <span className="font-mono text-primary">↺ head</span>}
          {nodes.length === 0 && <div className="text-sm text-muted-foreground">List is empty.</div>}
        </div>
      }
      explanation={exp}
    />
  );
}
