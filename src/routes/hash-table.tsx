import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/hash-table")({
  head: () => ({
    meta: [
      { title: "Hash Table Visualizer — DSALab" },
      { name: "description", content: "Hashing with chaining for collisions. Insert, search, delete keys." },
    ],
  }),
  component: HashPage,
});

const SIZE = 8;
const hash = (k: string) => {
  let s = 0; for (const c of k) s += c.charCodeAt(0);
  return s % SIZE;
};

type Entry = { key: string; value: string };

function HashPage() {
  const [buckets, setBuckets] = useState<Entry[][]>(Array.from({ length: SIZE }, () => []));
  const [key, setKey] = useState(""); const [val, setVal] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);
  const [hl, setHl] = useState<number>(-1);
  const snap = () => buckets.map((b, i) => `${i}:[${b.map((e) => e.key).join(",")}]`).join(" ");

  const insert = () => {
    if (!key) return toast.error("Invalid Input");
    const h = hash(key); setHl(h); setTimeout(() => setHl(-1), 700);
    const before = snap();
    const next = buckets.map((b) => [...b]);
    const idx = next[h].findIndex((e) => e.key === key);
    if (idx >= 0) next[h][idx].value = val;
    else next[h].push({ key, value: val });
    setBuckets(next);
    setExp({ op: `Insert ${key}=${val}`, before, after: snap(),
      process: [`hash(${key}) = sum(charCodes) % ${SIZE} = ${h}`, idx >= 0 ? "Key exists — overwrite" : "Append to chain"],
      time: "O(1) avg", space: "O(n)" });
    addHistory("Hash Table", "insert", `${key}=${val} → bucket ${h}`);
  };
  const search = () => {
    if (!key) return toast.error("Invalid Input");
    const h = hash(key); setHl(h); setTimeout(() => setHl(-1), 800);
    const e = buckets[h].find((x) => x.key === key);
    if (!e) toast.error("Node Not Found");
    setExp({ op: `Search ${key}`, before: snap(), after: e ? `${e.key}=${e.value}` : "Not found",
      process: [`hash(${key}) = ${h}`, `Scan bucket ${h}`], time: "O(1) avg", space: "O(1)" });
    addHistory("Hash Table", "search", key);
  };
  const del = () => {
    if (!key) return toast.error("Invalid Input");
    const h = hash(key);
    const before = snap();
    const next = buckets.map((b, i) => (i === h ? b.filter((e) => e.key !== key) : b));
    setBuckets(next);
    setExp({ op: `Delete ${key}`, before, after: snap(), process: [`hash(${key}) = ${h}`, "Remove from chain"], time: "O(1) avg", space: "O(1)" });
    addHistory("Hash Table", "delete", key);
  };

  return (
    <VisualizerShell
      title="Hash Table Visualizer"
      description={`Hash function: sum of char codes mod ${SIZE}. Collisions resolved via chaining.`}
      complexity={{ time: "O(1) avg", space: "O(n)" }}
      controls={
        <div className="space-y-3">
          <div><Label className="text-xs">Key</Label><Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="apple" /></div>
          <div><Label className="text-xs">Value</Label><Input value={val} onChange={(e) => setVal(e.target.value)} placeholder="red" /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={insert}>Insert</Button>
            <Button variant="outline" onClick={search}>Search</Button>
            <Button variant="secondary" onClick={del}>Delete</Button>
            <Button variant="destructive" onClick={() => { setExp({ op: "Clear", time: "O(n)", space: "O(1)" }); setBuckets(Array.from({ length: SIZE }, () => [])); addHistory("Hash Table", "clear"); }}>Clear</Button>
          </div>
        </div>
      }
      canvas={
        <div className="space-y-2">
          {buckets.map((b, i) => (
            <div key={i} className={`flex items-center gap-3 rounded-md border px-3 py-2 transition ${
              hl === i ? "border-[color:var(--highlight)] bg-[color:var(--highlight)]/15" : "border-border bg-card"
            }`}>
              <div className="w-10 text-right font-mono text-sm text-muted-foreground">{i}</div>
              <div className="flex flex-wrap gap-1.5">
                <AnimatePresence>
                  {b.map((e) => (
                    <motion.span key={e.key} layout initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
                      className="inline-flex items-center rounded-md bg-primary/15 px-2 py-1 font-mono text-xs text-primary">
                      {e.key} <span className="ml-1 text-foreground/60">→ {e.value || "—"}</span>
                    </motion.span>
                  ))}
                </AnimatePresence>
                {b.length === 0 && <span className="text-xs text-muted-foreground">empty</span>}
              </div>
            </div>
          ))}
        </div>
      }
      explanation={exp}
    />
  );
}
