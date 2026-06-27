import { useEffect, useState, useCallback } from "react";

export type HistoryEntry = {
  id: string;
  ts: number;
  topic: string;
  op: string;
  detail?: string;
};

const KEY = "dsa.history.v1";
const listeners = new Set<() => void>();

function read(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
function write(items: HistoryEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(-500)));
  listeners.forEach((l) => l());
}

export function addHistory(topic: string, op: string, detail?: string) {
  if (typeof window === "undefined") return;
  const items = read();
  items.push({ id: Math.random().toString(36).slice(2), ts: Date.now(), topic, op, detail });
  write(items);
}

export function clearHistory() {
  write([]);
}

export function useHistory() {
  const [items, setItems] = useState<HistoryEntry[]>([]);
  useEffect(() => {
    setItems(read());
    const cb = () => setItems(read());
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  const clear = useCallback(() => clearHistory(), []);
  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsa-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [items]);
  return { items, clear, exportJson };
}
