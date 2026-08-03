"use client";

import Link from "next/link";
import { useData } from "@/components/Shell";
import { ViewRenderer, QuickAddTask } from "@/components/Views";
import { applyView } from "@/lib/data";

function Stat({ label, value, tone }: { label: string; value: number | string; tone?: "amber" | "bad" }) {
  return (
    <div className="pr-7">
      <div className="eyebrow">{label}</div>
      <div
        className={`num !text-[26px] font-medium mt-0.5 ${
          tone === "bad" ? "text-[var(--bad)]" : tone === "amber" ? "text-amber" : "text-text"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function Home() {
  const { views, tasks, items, loading } = useData();

  const open = tasks.filter((t) => t.status !== "done");
  const overdue = applyView(open, { source: "tasks", filters: [{ field: "due_date", op: "overdue" }] });
  const today = applyView(open, { source: "tasks", filters: [{ field: "due_date", op: "within_days", value: 0 }] });
  const active = items.filter((i) => i.type_key === "active" && !i.archived);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const homeTiles = views.filter((v) => v.on_home).sort((a, b) => a.sort_order - b.sort_order);

  if (loading) return <div className="eyebrow">Loading</div>;

  return (
    <div className="max-w-[1180px]">
      <div className="flex items-baseline justify-between">
        <h1 className="font-label uppercase tracking-[0.1em] text-[26px] font-bold leading-none">
          {greeting}, Tyler
        </h1>
        <span className="num text-[11.5px] text-[var(--muted)]">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </span>
      </div>

      <div className="tickrule tickrule-major mt-4 mb-5" />

      <div className="flex flex-wrap gap-y-4">
        <Stat label="Open tasks" value={open.length} />
        <Stat label="Overdue" value={overdue.length} tone={overdue.length ? "bad" : undefined} />
        <Stat label="Due today" value={today.length} tone={today.length ? "amber" : undefined} />
        <Stat label="Active jobs" value={active.length} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-8">
        {homeTiles.map((v) => (
          <section key={v.id} className={v.home_span >= 2 ? "xl:col-span-2" : ""}>
            <div className="flex items-center justify-between pb-2">
              <Link href={`/v/${v.id}`} className="eyebrow hover:text-amber">
                {v.name}
              </Link>
              <Link href={`/v/${v.id}`} className="eyebrow hover:text-amber">
                Open
              </Link>
            </div>
            <div className="h-[2px] bg-line mb-1" />
            <ViewRenderer config={v.config} limit={v.config.source === "tasks" ? 12 : 9} />
            {v.config.source === "tasks" && <QuickAddTask />}
          </section>
        ))}
      </div>
    </div>
  );
}
