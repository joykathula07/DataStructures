import { useHistory } from "@/lib/history";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { History, Download, Trash2 } from "lucide-react";

export function HistoryDrawer() {
  const { items, clear, exportJson } = useHistory();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="History">
          <History className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[380px] sm:w-[420px]">
        <SheetHeader>
          <SheetTitle>Operation History</SheetTitle>
        </SheetHeader>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="outline" onClick={exportJson} disabled={!items.length}>
            <Download className="mr-1 h-3.5 w-3.5" /> Export
          </Button>
          <Button size="sm" variant="outline" onClick={clear} disabled={!items.length}>
            <Trash2 className="mr-1 h-3.5 w-3.5" /> Clear
          </Button>
        </div>
        <div className="mt-3 h-[calc(100vh-160px)] overflow-y-auto rounded-md border border-border">
          {items.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">No operations yet.</div>
          )}
          {items
            .slice()
            .reverse()
            .map((it) => (
              <div key={it.id} className="border-b border-border px-3 py-2 text-sm last:border-b-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    <span className="text-primary">{it.topic}</span> · {it.op}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(it.ts).toLocaleTimeString()}
                  </span>
                </div>
                {it.detail && <div className="mt-0.5 font-mono text-xs text-muted-foreground">{it.detail}</div>}
              </div>
            ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
