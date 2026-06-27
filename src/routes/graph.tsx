import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/graph")({
  head: () => ({
    meta: [
      { title: "Graph Visualizer — DSALab" },
      { name: "description", content: "Add vertices and edges, then animate BFS and DFS traversals." },
    ],
  }),
  component: GraphPage,
});

type Vertex = { id: string; x: number; y: number };

function GraphPage() {
  const [vertices, setVertices] = useState<Vertex[]>([
    { id: "A", x: 120, y: 100 }, { id: "B", x: 260, y: 80 }, { id: "C", x: 380, y: 160 },
    { id: "D", x: 180, y: 240 }, { id: "E", x: 320, y: 280 },
  ]);
  const [edges, setEdges] = useState<[string, string][]>([["A", "B"], ["A", "D"], ["B", "C"], ["C", "E"], ["D", "E"]]);
  const [vName, setVName] = useState("");
  const [src, setSrc] = useState("");
  const [dst, setDst] = useState("");
  const [visited, setVisited] = useState<string[]>([]);
  const [exp, setExp] = useState<Explanation | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const adj = (id: string) =>
    edges.filter(([a, b]) => a === id || b === id).map(([a, b]) => (a === id ? b : a));

  const addVertex = () => {
    if (!vName) return toast.error("Invalid Input");
    if (vertices.find((v) => v.id === vName)) return toast.error("Duplicate Vertex");
    setVertices((v) => [...v, { id: vName, x: 60 + Math.random() * 320, y: 60 + Math.random() * 220 }]);
    setExp({ op: `Add Vertex ${vName}`, time: "O(1)", space: "O(1)" });
    addHistory("Graph", "addVertex", vName); setVName("");
  };
  const removeVertex = () => {
    if (!vertices.find((v) => v.id === vName)) return toast.error("Node Not Found");
    setVertices((v) => v.filter((x) => x.id !== vName));
    setEdges((e) => e.filter(([a, b]) => a !== vName && b !== vName));
    setExp({ op: `Remove Vertex ${vName}`, time: "O(V+E)", space: "O(1)" });
    addHistory("Graph", "removeVertex", vName); setVName("");
  };
  const addEdge = () => {
    if (!src || !dst || src === dst) return toast.error("Invalid Input");
    if (!vertices.find((v) => v.id === src) || !vertices.find((v) => v.id === dst)) return toast.error("Node Not Found");
    if (edges.find(([a, b]) => (a === src && b === dst) || (a === dst && b === src))) return toast.error("Edge exists");
    setEdges((e) => [...e, [src, dst]]);
    setExp({ op: `Add Edge ${src}–${dst}`, time: "O(1)", space: "O(1)" });
    addHistory("Graph", "addEdge", `${src}-${dst}`);
  };
  const removeEdge = () => {
    setEdges((e) => e.filter(([a, b]) => !((a === src && b === dst) || (a === dst && b === src))));
    setExp({ op: `Remove Edge ${src}–${dst}`, time: "O(E)", space: "O(1)" });
    addHistory("Graph", "removeEdge", `${src}-${dst}`);
  };
  const bfs = async () => {
    if (!vertices.find((v) => v.id === src)) return toast.error("Start vertex not found");
    setVisited([]);
    const seen = new Set<string>([src]); const q = [src]; const order: string[] = [];
    while (q.length) { const x = q.shift()!; order.push(x);
      for (const n of adj(x)) if (!seen.has(n)) { seen.add(n); q.push(n); } }
    for (const x of order) { setVisited((v) => [...v, x]); await new Promise((r) => setTimeout(r, 400)); }
    setExp({ op: `BFS from ${src}`, after: order.join(" → "), process: ["Use queue, visit neighbors level by level"], time: "O(V+E)", space: "O(V)" });
    addHistory("Graph", "bfs", src);
  };
  const dfs = async () => {
    if (!vertices.find((v) => v.id === src)) return toast.error("Start vertex not found");
    setVisited([]);
    const seen = new Set<string>(); const order: string[] = [];
    const go = (x: string) => { if (seen.has(x)) return; seen.add(x); order.push(x); for (const n of adj(x)) go(n); };
    go(src);
    for (const x of order) { setVisited((v) => [...v, x]); await new Promise((r) => setTimeout(r, 400)); }
    setExp({ op: `DFS from ${src}`, after: order.join(" → "), process: ["Recurse deeper before backtracking"], time: "O(V+E)", space: "O(V)" });
    addHistory("Graph", "dfs", src);
  };

  const vmap = new Map(vertices.map((v) => [v.id, v]));

  return (
    <VisualizerShell
      title="Graph Visualizer"
      description="Undirected graph as adjacency list. Drag nodes to reposition. Run BFS/DFS from a vertex."
      complexity={{ time: "O(V+E)", space: "O(V)" }}
      controls={
        <div className="space-y-3">
          <div><Label className="text-xs">Vertex</Label><Input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="e.g. F" /></div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={addVertex}>Add Vertex</Button>
            <Button size="sm" variant="secondary" onClick={removeVertex}>Remove Vertex</Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label className="text-xs">Source</Label><Input value={src} onChange={(e) => setSrc(e.target.value)} /></div>
            <div><Label className="text-xs">Destination</Label><Input value={dst} onChange={(e) => setDst(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={addEdge}>Add Edge</Button>
            <Button size="sm" variant="secondary" onClick={removeEdge}>Remove Edge</Button>
            <Button size="sm" variant="outline" onClick={bfs}>BFS</Button>
            <Button size="sm" variant="outline" onClick={dfs}>DFS</Button>
            <Button size="sm" variant="destructive" className="col-span-2" onClick={() => setVisited([])}>Clear Highlight</Button>
          </div>
        </div>
      }
      canvas={
        <svg
          viewBox="0 0 480 360" className="mx-auto h-full w-full max-h-[420px] select-none"
          onMouseMove={(e) => {
            if (!drag.current) return;
            const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 480;
            const y = ((e.clientY - rect.top) / rect.height) * 360;
            setVertices((vs) => vs.map((v) => (v.id === drag.current!.id ? { ...v, x: x - drag.current!.dx, y: y - drag.current!.dy } : v)));
          }}
          onMouseUp={() => (drag.current = null)}
          onMouseLeave={() => (drag.current = null)}
        >
          {edges.map(([a, b], i) => {
            const va = vmap.get(a)!; const vb = vmap.get(b)!;
            return <line key={i} x1={va.x} y1={va.y} x2={vb.x} y2={vb.y} stroke="var(--color-border)" strokeWidth={2} />;
          })}
          {vertices.map((v) => {
            const ord = visited.indexOf(v.id);
            const isVis = ord >= 0;
            return (
              <g key={v.id} onMouseDown={(e) => {
                const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 480;
                const y = ((e.clientY - rect.top) / rect.height) * 360;
                drag.current = { id: v.id, dx: x - v.x, dy: y - v.y };
              }} style={{ cursor: "grab" }}>
                <motion.circle cx={v.x} cy={v.y} r={22}
                  animate={{ scale: 1 }} initial={{ scale: 0 }}
                  fill={isVis ? "var(--color-primary)" : "var(--color-card)"}
                  stroke="var(--color-primary)" strokeWidth={2} />
                <text x={v.x} y={v.y + 4} textAnchor="middle" className={`font-mono text-sm ${isVis ? "fill-primary-foreground" : "fill-foreground"}`}>{v.id}</text>
                {isVis && <text x={v.x} y={v.y - 28} textAnchor="middle" className="fill-accent text-[10px] font-semibold">#{ord + 1}</text>}
              </g>
            );
          })}
        </svg>
      }
      explanation={exp}
    />
  );
}
