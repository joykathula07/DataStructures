import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { VisualizerShell, type Explanation } from "@/components/visualizer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { addHistory } from "@/lib/history";

export const Route = createFileRoute("/sorting")({
  head: () => ({
    meta: [
      { title: "Sorting Visualizer — DSALab" },
      { name: "description", content: "Bubble, selection, insertion, merge, quick, heap sort animated bars." },
    ],
  }),
  component: SortPage,
});

type Step = { arr: number[]; compare?: number[]; swap?: number[]; sorted?: number[] };

function* bubble(arr: number[]): Generator<Step> {
  const a = [...arr]; const sorted: number[] = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      yield { arr: [...a], compare: [j, j + 1], sorted: [...sorted] };
      if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; yield { arr: [...a], swap: [j, j + 1], sorted: [...sorted] }; }
    }
    sorted.unshift(a.length - i - 1);
  }
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}
function* selection(arr: number[]): Generator<Step> {
  const a = [...arr]; const sorted: number[] = [];
  for (let i = 0; i < a.length; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      yield { arr: [...a], compare: [min, j], sorted: [...sorted] };
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) { [a[i], a[min]] = [a[min], a[i]]; yield { arr: [...a], swap: [i, min], sorted: [...sorted] }; }
    sorted.push(i);
  }
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}
function* insertion(arr: number[]): Generator<Step> {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0 && a[j - 1] > a[j]) {
      yield { arr: [...a], compare: [j - 1, j] };
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      yield { arr: [...a], swap: [j - 1, j] };
      j--;
    }
  }
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}
function* quick(arr: number[]): Generator<Step> {
  const a = [...arr];
  function* go(lo: number, hi: number): Generator<Step> {
    if (lo >= hi) return;
    const pivot = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) {
      yield { arr: [...a], compare: [j, hi] };
      if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; yield { arr: [...a], swap: [i, j] }; i++; }
    }
    [a[i], a[hi]] = [a[hi], a[i]]; yield { arr: [...a], swap: [i, hi] };
    yield* go(lo, i - 1); yield* go(i + 1, hi);
  }
  yield* go(0, a.length - 1);
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}
function* merge(arr: number[]): Generator<Step> {
  const a = [...arr];
  function* go(l: number, r: number): Generator<Step> {
    if (l >= r) return;
    const m = (l + r) >> 1;
    yield* go(l, m); yield* go(m + 1, r);
    const left = a.slice(l, m + 1); const right = a.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      yield { arr: [...a], compare: [l + i, m + 1 + j] };
      if (left[i] <= right[j]) a[k++] = left[i++]; else a[k++] = right[j++];
      yield { arr: [...a] };
    }
    while (i < left.length) { a[k++] = left[i++]; yield { arr: [...a] }; }
    while (j < right.length) { a[k++] = right[j++]; yield { arr: [...a] }; }
  }
  yield* go(0, a.length - 1);
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}
function* heapSort(arr: number[]): Generator<Step> {
  const a = [...arr];
  const sift = function* (n: number, i: number): Generator<Step> {
    while (true) {
      const l = 2 * i + 1, r = 2 * i + 2; let best = i;
      if (l < n && a[l] > a[best]) best = l;
      if (r < n && a[r] > a[best]) best = r;
      if (best !== i) { [a[i], a[best]] = [a[best], a[i]]; yield { arr: [...a], swap: [i, best] }; i = best; } else break;
    }
  };
  for (let i = (a.length >> 1) - 1; i >= 0; i--) yield* sift(a.length, i);
  const sorted: number[] = [];
  for (let i = a.length - 1; i > 0; i--) {
    [a[0], a[i]] = [a[i], a[0]]; yield { arr: [...a], swap: [0, i], sorted: [...sorted] };
    sorted.unshift(i); yield* sift(i, 0);
  }
  yield { arr: [...a], sorted: a.map((_, i) => i) };
}

const ALGOS = {
  bubble: { name: "Bubble Sort", fn: bubble, time: "O(n²)", space: "O(1)" },
  selection: { name: "Selection Sort", fn: selection, time: "O(n²)", space: "O(1)" },
  insertion: { name: "Insertion Sort", fn: insertion, time: "O(n²)", space: "O(1)" },
  merge: { name: "Merge Sort", fn: merge, time: "O(n log n)", space: "O(n)" },
  quick: { name: "Quick Sort", fn: quick, time: "O(n log n) avg", space: "O(log n)" },
  heap: { name: "Heap Sort", fn: heapSort, time: "O(n log n)", space: "O(1)" },
};
type Algo = keyof typeof ALGOS;

function SortPage() {
  const [algo, setAlgo] = useState<Algo>("bubble");
  const [arr, setArr] = useState<number[]>([34, 7, 23, 32, 5, 62, 18, 44, 12, 28]);
  const [input, setInput] = useState("34,7,23,32,5,62,18,44,12,28");
  const [steps, setSteps] = useState<Step[]>([]);
  const [si, setSi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [exp, setExp] = useState<Explanation | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = () => { setPlaying(false); setSteps([]); setSi(0); };
  const random = () => { const r = Array.from({ length: 12 }, () => Math.floor(Math.random() * 90) + 5); setArr(r); setInput(r.join(",")); reset(); };
  const apply = () => { const r = input.split(",").map((s) => parseInt(s.trim())).filter((n) => !Number.isNaN(n)); if (r.length) { setArr(r); reset(); } };
  const build = () => {
    const gen = ALGOS[algo].fn(arr);
    const all: Step[] = []; for (const s of gen) all.push(s);
    setSteps(all); setSi(0); setExp({ op: ALGOS[algo].name, before: "[" + arr.join(", ") + "]",
      after: all.length ? "[" + all[all.length - 1].arr.join(", ") + "]" : "", time: ALGOS[algo].time, space: ALGOS[algo].space,
      process: [`${all.length} steps`] });
    addHistory("Sorting", algo);
  };

  useEffect(() => {
    if (!playing) return;
    if (si >= steps.length - 1) { setPlaying(false); return; }
    timer.current = setTimeout(() => setSi((i) => i + 1), Math.max(20, 220 - speed * 2));
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [playing, si, steps, speed]);

  const cur = steps[si];
  const display = cur?.arr ?? arr;
  const max = Math.max(...display, 1);

  return (
    <VisualizerShell
      title="Sorting Visualizer"
      description="Six sorting algorithms with step-by-step animation, play/pause and speed control."
      complexity={{ time: ALGOS[algo].time, space: ALGOS[algo].space }}
      controls={
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Algorithm</Label>
            <Select value={algo} onValueChange={(v) => { setAlgo(v as Algo); reset(); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(ALGOS).map(([k, a]) => <SelectItem key={k} value={k}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Array (csv)</Label>
            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)} />
              <Button size="sm" variant="outline" onClick={apply}>Set</Button>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={random} className="w-full">Random Array</Button>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => { if (!steps.length) build(); setPlaying(true); }}>{playing ? "Playing…" : "Start"}</Button>
            <Button variant="secondary" onClick={() => setPlaying(false)}>Pause</Button>
            <Button variant="outline" onClick={() => setSi((i) => Math.min(steps.length - 1, i + 1))}>Step</Button>
            <Button variant="destructive" onClick={reset}>Reset</Button>
          </div>
          <div>
            <Label className="text-xs">Speed</Label>
            <Slider value={[speed]} onValueChange={(v) => setSpeed(v[0])} min={1} max={100} step={1} />
          </div>
          <div className="rounded-md border border-border bg-card p-2 text-xs">
            Step <span className="font-mono">{si + (steps.length ? 1 : 0)}</span> / <span className="font-mono">{steps.length}</span>
          </div>
        </div>
      }
      canvas={
        <div className="flex h-full min-h-[320px] items-end justify-center gap-1 px-2">
          {display.map((v, i) => {
            const isComp = cur?.compare?.includes(i);
            const isSwap = cur?.swap?.includes(i);
            const isSorted = cur?.sorted?.includes(i);
            const color = isSwap ? "var(--color-compare)" : isComp ? "var(--color-highlight)" : isSorted ? "var(--color-sorted)" : "var(--color-primary)";
            return (
              <motion.div key={i} layout
                animate={{ height: `${(v / max) * 280 + 20}px`, backgroundColor: color }}
                transition={{ duration: 0.12 }}
                className="flex w-7 items-end justify-center rounded-t text-[10px] font-mono text-primary-foreground" style={{ height: 20 }}>
                <span className="pb-0.5">{v}</span>
              </motion.div>
            );
          })}
        </div>
      }
      explanation={exp}
    />
  );
}
