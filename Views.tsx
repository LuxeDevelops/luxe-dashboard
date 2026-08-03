"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useData } from "./Shell";
import { applyView, cellValue, dueLabel, humanField, money, resolve } from "@/lib/data";
import type { Item, SavedView, Task, ViewConfig } from "@/lib/types";

/* ------------------------------ empty state ------------------------------ */

function Empty({ line, hint }: { line: string; hint?: string }) {
  return (
    <div className="border border-dashed border-line px-5 py-8 text-center">
      <div className="text-[13px] text-[var(--muted)]">{line}</div>
      {hint && <div className="eyebrow mt-2">{hint}</div>}
    </div>
  );
}

/* -------------------------------- tasks --------------------------------- */

export function TaskRow({ task, showItem = true }: { task: Task; showItem?: boolean }) {
  const { items, refresh } = useData();
  const [busy, setBusy] = useState(false);
  const item = items.find((i) => i.id === task.item_id);
  const due = dueLabel(task.due_date);

  async function toggle() {
    setBusy(true);
    await supabase
      .from("tasks")
      .update({ status: task.status === "done" ? "open" : "done" })
      .eq("id", task.id);
    await refresh();
    setBusy(false);
  }

  return (
    <div className={`flex items-center gap-3 py-2 hairline first:border-t-0 ${busy ? "opacity-50" : ""}`}>
      <button
        onClick={toggle}
        aria-label={task.status === "done" ? "Mark open" : "Mark done"}
        className={`w-[15px] h-[15px] shrink-0 border transition-colors ${
          task.status === "done" ? "bg-amber border-amber" : "border-[var(--line)] hover:border-[var(--steel)]"
        }`}
      />
      {task.priority === 1 && task.status !== "done" && (
        <span className="w-[3px] h-[15px] bg-[var(--bad)] shrink-0" title="High priority" />
      )}
      <span className={`flex-1 text-[13.5px] truncate ${task.status === "done" ? "line-through text-[var(--muted)]" : ""}`}>
        {task.title}
      </span>
      {showItem && item && (
        <Link href={`/i/${item.id}`} className="eyebrow hover:text-amber shrink-0 max-w-[160px] truncate">
          {item.title}
        </Link>
      )}
      {task.assignee && (
        <span className="num text-[11px] text-[var(--steel)] shrink-0">{task.assignee}</span>
      )}
      <span
        className={`num text-[11px] shrink-0 w-[70px] text-right ${
          due.tone === "bad" ? "text-[var(--bad)]" : due.tone === "warn" ? "text-[var(--warn)]" : "text-[var(--muted)]"
        }`}
      >
        {due.text}
      </span>
    </div>
  );
}

export function QuickAddTask({ itemId }: { itemId?: string }) {
  const { refresh } = useData();
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [due, setDue] = useState("");

  async function add() {
    if (!title.trim()) return;
    await supabase.from("tasks").insert({
      title: title.trim(),
      item_id: itemId ?? null,
      assignee: assignee.trim() || null,
      due_date: due || null,
    });
    setTitle(""); setAssignee(""); setDue("");
    await refresh();
  }

  return (
    <div className="flex gap-2 pt-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && add()}
        placeholder="Add a task"
        className="flex-1"
      />
      <input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Who" className="!w-[100px]" />
      <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="!w-[140px] num" />
      <button onClick={add} className="eyebrow text-amber px-3 border border-line hover:border-amber">
        Add
      </button>
    </div>
  );
}

function Checklist({ rows }: { rows: Task[] }) {
  if (!rows.length) return <Empty line="Nothing outstanding." hint="Clear board" />;
  return (
    <div>
      {rows.map((t) => (
        <TaskRow key={t.id} task={t} />
      ))}
    </div>
  );
}

/* -------------------------------- items --------------------------------- */

function Table({ rows, columns }: { rows: Item[]; columns: string[] }) {
  const cols = columns.length ? columns : ["title", "stage", "client_name", "contract_amount", "updated_at"];
  if (!rows.length) return <Empty line="No records here yet." hint="Add one, or ask Bolt" />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="hairline">
            {cols.map((c) => (
              <th key={c} className="eyebrow text-left py-2 pr-4 font-semibold whitespace-nowrap">
                {humanField(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="hairline hover:bg-[var(--raised)]">
              {cols.map((c, ci) => (
                <td key={c} className={`py-2 pr-4 whitespace-nowrap ${/amount|date|expires|start|end/.test(c) ? "num" : ""}`}>
                  {ci === 0 ? (
                    <Link href={`/i/${r.id}`} className="hover:text-amber">
                      {r.title}
                    </Link>
                  ) : (
                    cellValue(r, c)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cards({ rows }: { rows: Item[] }) {
  const { tasks } = useData();
  if (!rows.length) return <Empty line="No records here yet." hint="Add one, or ask Bolt" />;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {rows.map((r) => {
        const open = tasks.filter((t) => t.item_id === r.id && t.status !== "done").length;
        return (
          <Link key={r.id} href={`/i/${r.id}`} className="panel p-3.5 hover:border-[var(--steel)] block">
            <div className="flex items-start justify-between gap-2">
              <div className="text-[13.5px] font-medium leading-snug">{r.title}</div>
              {open > 0 && <span className="num text-[11px] text-amber shrink-0">{open}</span>}
            </div>
            {r.address && <div className="text-[12px] text-[var(--muted)] mt-1 truncate">{r.address}</div>}
            <div className="flex items-center justify-between mt-3 pt-2.5 hairline">
              <span className="eyebrow">{r.stage || "—"}</span>
              <span className="num text-[11px] text-[var(--steel)]">{money(r.contract_amount)}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function Board({ rows, stages }: { rows: Item[]; stages: string[] }) {
  const { tasks } = useData();
  const cols = stages.length ? stages : Array.from(new Set(rows.map((r) => r.stage || "Unstaged")));
  if (!rows.length) return <Empty line="No records here yet." hint="Add one, or ask Bolt" />;
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {cols.map((s) => {
        const inCol = rows.filter((r) => (r.stage || "Unstaged") === s);
        return (
          <div key={s} className="w-[228px] shrink-0">
            <div className="flex items-center justify-between pb-2">
              <span className="eyebrow">{s}</span>
              <span className="num text-[11px] text-[var(--muted)]">{inCol.length}</span>
            </div>
            <div className="h-[2px] bg-line mb-2" />
            <div className="space-y-2">
              {inCol.map((r) => {
                const open = tasks.filter((t) => t.item_id === r.id && t.status !== "done").length;
                return (
                  <Link key={r.id} href={`/i/${r.id}`} className="panel p-2.5 block hover:border-[var(--steel)]">
                    <div className="text-[13px] leading-snug">{r.title}</div>
                    {r.client_name && (
                      <div className="text-[11.5px] text-[var(--muted)] mt-1 truncate">{r.client_name}</div>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="num text-[10.5px] text-[var(--steel)]">{money(r.contract_amount)}</span>
                      {open > 0 && <span className="num text-[10.5px] text-amber">{open} open</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ dispatcher ------------------------------ */

export function ViewRenderer({ config, limit }: { config: ViewConfig; limit?: number }) {
  const { items, tasks, types } = useData();

  if (config.source === "tasks") {
    let rows = applyView(tasks, config) as Task[];
    if (limit) rows = rows.slice(0, limit);
    return <Checklist rows={rows} />;
  }

  let rows = applyView(items.filter((i) => !i.archived), config) as Item[];
  if (limit) rows = rows.slice(0, limit);

  const typeFilter = (config.filters ?? []).find((f) => f.field === "type_key" && f.op === "eq");
  const stages = typeFilter ? types.find((t) => t.key === typeFilter.value)?.stages ?? [] : [];

  switch (config.layout) {
    case "board":  return <Board rows={rows} stages={stages} />;
    case "cards":  return <Cards rows={rows} />;
    default:       return <Table rows={rows} columns={config.columns ?? []} />;
  }
}

export function ViewCount({ config }: { config: ViewConfig }) {
  const { items, tasks } = useData();
  const rows = config.source === "tasks" ? applyView(tasks, config) : applyView(items.filter((i) => !i.archived), config);
  return <span className="num text-[11px] text-[var(--muted)]">{rows.length}</span>;
}
