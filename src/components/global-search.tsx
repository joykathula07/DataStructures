import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { searchIndex } from "@/lib/searchIndex";

export function GlobalSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const results = useMemo(() => searchIndex(q), [q]);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
    setQ("");
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("global-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (i: number) => {
    const r = results[i];
    if (!r) return;
    setOpen(false);
    setQ("");
    navigate({ to: r.route } as never);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
        <input
          id="global-search-input"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => q && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, results.length - 1));
            else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
            else if (e.key === "Enter") go(active);
            else if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search ops: push, bfs, sort…  (⌘K)"
          className="w-full rounded-lg border border-border bg-secondary/60 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:bg-card"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-border bg-popover shadow-2xl">
          {results.map((r, i) => (
            <button
              key={r.label}
              onMouseDown={(e) => {
                e.preventDefault();
                go(i);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${
                i === active ? "bg-accent/20" : ""
              }`}
            >
              <span>{r.label}</span>
              <span className="text-xs text-muted-foreground">{r.topic}</span>
            </button>
          ))}
        </div>
      )}
      {open && q && results.length === 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-lg border border-border bg-popover p-3 text-sm text-muted-foreground shadow-2xl">
          No results for "{q}"
        </div>
      )}
    </div>
  );
}
