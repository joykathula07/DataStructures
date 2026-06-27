import { Link, useRouterState } from "@tanstack/react-router";
import { TOPICS, TOPIC_GROUPS } from "@/lib/topics";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="h-full overflow-y-auto p-3">
      <Link
        to="/"
        onClick={onNavigate}
        className={`mb-3 block rounded-md px-3 py-2 text-sm font-medium transition ${
          pathname === "/" ? "bg-primary/15 text-primary" : "hover:bg-sidebar-accent"
        }`}
      >
        Home
      </Link>
      {TOPIC_GROUPS.map((group) => (
        <div key={group} className="mb-4">
          <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group}
          </div>
          {TOPICS.filter((t) => t.group === group).map((t) => {
            const Icon = t.icon;
            const active = pathname === t.route;
            return (
              <Link
                key={t.route}
                to={t.route}
                onClick={onNavigate}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                  active ? "bg-primary/15 text-primary" : "text-foreground/80 hover:bg-sidebar-accent hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
