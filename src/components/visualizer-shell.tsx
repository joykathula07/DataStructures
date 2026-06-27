import { ReactNode } from "react";

export type Explanation = {
  op: string;
  before?: string;
  process?: string[];
  after?: string;
  time?: string;
  space?: string;
};

export function VisualizerShell({
  title,
  description,
  controls,
  canvas,
  explanation,
  complexity,
}: {
  title: string;
  description: string;
  controls: ReactNode;
  canvas: ReactNode;
  explanation?: Explanation | null;
  complexity?: { time: string; space: string };
}) {
  return (
    <div className="gradient-bg min-h-[calc(100vh-3.5rem)] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
          </div>
          {complexity && (
            <div className="flex gap-2 text-xs">
              <span className="rounded-full border border-border bg-card px-3 py-1">
                Time: <span className="font-mono text-primary">{complexity.time}</span>
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1">
                Space: <span className="font-mono text-accent">{complexity.space}</span>
              </span>
            </div>
          )}
        </header>
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section className="glass rounded-xl p-4">{controls}</section>
          <section className="glass min-h-[360px] rounded-xl p-4">{canvas}</section>
        </div>
        {explanation && (
          <section className="glass rounded-xl p-4">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Last Operation
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Operation" value={explanation.op} mono />
              {explanation.before !== undefined && <Field label="Before" value={explanation.before} mono />}
              {explanation.after !== undefined && <Field label="After" value={explanation.after} mono />}
              <Field
                label="Complexity"
                value={`Time ${explanation.time ?? "—"} · Space ${explanation.space ?? "—"}`}
              />
            </div>
            {explanation.process && explanation.process.length > 0 && (
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-foreground/80">
                {explanation.process.map((p, i) => (
                  <li key={i} className="font-mono">{p}</li>
                ))}
              </ol>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-sm ${mono ? "font-mono break-all" : ""}`}>{value}</div>
    </div>
  );
}
