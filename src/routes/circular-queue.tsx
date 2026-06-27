import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/circular-queue")({
  head: () => ({
    meta: [
      { title: "Circular Queue Visualizer — DSALab" },
      { name: "description", content: "Fixed-size circular queue with wrap-around front and rear pointers." },
    ],
  }),
  component: CQPage,
});

const SIZE = 8;

function CQPage() {
  const [buf, setBuf] = useState<(number | null)[]>(Array(SIZE).fill(null));
  const [front, setFront] = useState(-1);
  const [rear, setRear] = useState(-1);
  const [value, setValue] = useState("");
  const [exp, setExp] = useState<Explanation | null>(null);

  const isEmpty = front === -1;
  const isFull = !isEmpty && (rear + 1) % SIZE === front;
  const snap = () => buf.map((v, i) => `${i}:${v ?? "_"}`).join(" ");

  const enqueue = () => {
    const n = parseInt(value);
    if (Number.isNaN(n)) return toast.error("Invalid Input");
    if (isFull) return toast.error("Queue is Full");
    const before = snap();
    const nb = [...buf];
    let nf = front, nr = rear;
    if (isEmpty) { nf = 0; nr = 0; } else nr = (rear + 1) % SIZE;
    nb[nr] = n;
    setBuf(nb); setFront(nf); setRear(nr);
    setExp({ op: `Enqueue ${n}`, before, after: nb.map((v, i) => `${i}:${v ?? "_"}`).join(" "),
      process: [`rear = (rear + 1) % ${SIZE}`, `buf[rear] = ${n}`], time: "O(1)", space: "O(1)" });
    addHistory("Circular Queue", "enqueue", String(n));
  };
  const dequeue = () => {
    if (isEmpty) return toast.error("Queue is Empty");
    const before = snap();
    const removed = buf[front]!;
    const nb = [...buf]; nb[front] = null;
    let nf = front, nr = rear;
    if (front === rear) { nf = -1; nr = -1; } else nf = (front + 1) % SIZE;
    setBuf(nb); setFront(nf); setRear(nr);
    setExp({ op: `Dequeue ${removed}`, before, after: nb.map((v, i) => `${i}:${v ?? "_"}`).join(" "),
      process: [`buf[front] = null`, `front = (front + 1) % ${SIZE}`], time: "O(1)", space: "O(1)" });
    addHistory("Circular Queue", "dequeue", String(removed));
  };

  const R = 110;
  const cx = 160, cy = 160;
  return (
    <VisualizerShell
      title="Circular Queue Visualizer"
      description={`Fixed-capacity circular buffer (size ${SIZE}) with wrap-around indices.`}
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
            <Button variant="outline" onClick={() => toast.info(`Front = ${front === -1 ? "—" : buf[front]}`)}>Front</Button>
            <Button variant="outline" onClick={() => toast.info(`Rear = ${rear === -1 ? "—" : buf[rear]}`)}>Rear</Button>
            <Button variant="outline" onClick={() => toast.info(isEmpty ? "Empty" : "Not empty")}>isEmpty</Button>
            <Button variant="outline" onClick={() => toast.info(isFull ? "Full" : "Not full")}>isFull</Button>
          </div>
          <div className="rounded-md border border-border bg-card p-3 text-xs font-mono">
            front={front} rear={rear}
          </div>
        </div>
      }
      canvas={
        <div className="flex justify-center">
          <svg width={320} height={320} className="overflow-visible">
            {buf.map((v, i) => {
              const a = (i / SIZE) * 2 * Math.PI - Math.PI / 2;
              const x = cx + R * Math.cos(a);
              const y = cy + R * Math.sin(a);
              const active = v !== null;
              const isFront = i === front;
              const isRear = i === rear;
              return (
                <g key={i}>
                  <motion.circle
                    cx={x} cy={y} r={26}
                    fill={active ? "var(--color-card)" : "transparent"}
                    stroke={isFront ? "var(--color-primary)" : isRear ? "var(--color-accent)" : "var(--color-border)"}
                    strokeWidth={isFront || isRear ? 2.5 : 1.5}
                    initial={false}
                    animate={{ scale: active ? 1 : 0.85 }}
                  />
                  <text x={x} y={y + 4} textAnchor="middle" className="fill-foreground font-mono text-sm">
                    {v ?? ""}
                  </text>
                  <text x={x} y={y + 44} textAnchor="middle" className="fill-muted-foreground text-[10px]">{i}</text>
                  {isFront && <text x={x} y={y - 36} textAnchor="middle" className="fill-primary text-xs font-semibold">front</text>}
                  {isRear && <text x={x} y={y - (isFront ? 50 : 36)} textAnchor="middle" className="fill-accent text-xs font-semibold">rear</text>}
                </g>
              );
            })}
          </svg>
        </div>
      }
      explanation={exp}
    />
  );
}
