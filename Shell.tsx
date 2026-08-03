"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Item, ItemType, SavedView, Task } from "@/lib/types";
import BoltMark from "./BoltMark";

/* ============================== data context ============================== */

type Ctx = {
  types: ItemType[];
  views: SavedView[];
  items: Item[];
  tasks: Task[];
  loading: boolean;
  refresh: () => Promise<void>;
};

const DataCtx = createContext<Ctx>(null as any);
export const useData = () => useContext(DataCtx);

/* ================================= login ================================= */

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setErr(error.message);
    setBusy(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[340px]">
        <div className="flex items-center gap-3 mb-1">
          <BoltMark size={32} />
          <div>
            <div className="font-label text-[22px] font-bold tracking-[0.12em] uppercase leading-none">
              Luxe
            </div>
            <div className="eyebrow mt-1">Development Group</div>
          </div>
        </div>

        <div className="tickrule tickrule-major my-5" />

        <div className="panel bracket p-5">
          <label className="eyebrow block mb-1.5">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && signIn()}
            autoComplete="username"
          />
          <label className="eyebrow block mb-1.5 mt-4">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && signIn()}
            autoComplete="current-password"
          />
          {err && <div className="text-[12px] text-[var(--bad)] mt-3">{err}</div>}
          <button
            onClick={signIn}
            disabled={busy}
            className="w-full mt-5 bg-amber text-ink font-label uppercase tracking-[0.12em] font-bold text-[13px] py-2.5 disabled:opacity-50"
          >
            {busy ? "Signing in" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================ sidebar ================================ */

function NavLink({ href, label, meta }: { href: string; label: string; meta?: string | number }) {
  const path = usePathname();
  const active = path === href;
  return (
    <Link
      href={href}
      className={`group flex items-center justify-between pl-3 pr-2.5 py-[7px] border-l-2 text-[13px] transition-colors ${
        active
          ? "border-l-amber bg-[var(--raised)] text-text"
          : "border-l-transparent text-[var(--muted)] hover:text-text hover:bg-[var(--raised)]/50"
      }`}
    >
      <span className="truncate">{label}</span>
      {meta !== undefined && meta !== 0 && (
        <span className={`num text-[11px] ${active ? "text-amber" : "text-[var(--muted)]"}`}>{meta}</span>
      )}
    </Link>
  );
}

function Sidebar() {
  const { types, views, items, tasks } = useData();
  const openTasks = tasks.filter((t) => t.status !== "done");

  return (
    <aside className="w-[212px] shrink-0 border-r border-line bg-panel flex flex-col h-screen sticky top-0">
      <div className="px-4 pt-4 pb-3">
        <div className="font-label text-[19px] font-bold tracking-[0.14em] uppercase leading-none">
          Luxe
        </div>
        <div className="eyebrow mt-1 text-[10px]">Operations</div>
      </div>

      <div className="tickrule mx-0" />

      <nav className="flex-1 overflow-y-auto py-3">
        <div className="eyebrow px-3 pb-1.5">Dashboard</div>
        <NavLink href="/" label="Home" meta={openTasks.length} />

        {views.filter((v) => v.in_sidebar).length > 0 && (
          <>
            <div className="eyebrow px-3 pt-4 pb-1.5">Views</div>
            {views
              .filter((v) => v.in_sidebar)
              .map((v) => (
                <NavLink key={v.id} href={`/v/${v.id}`} label={v.name} />
              ))}
          </>
        )}

        <div className="eyebrow px-3 pt-4 pb-1.5">Records</div>
        {types.map((t) => (
          <NavLink
            key={t.key}
            href={`/v/type-${t.key}`}
            label={t.plural_label || t.label}
            meta={items.filter((i) => i.type_key === t.key && !i.archived).length}
          />
        ))}
      </nav>

      <div className="hairline p-3">
        <button
          onClick={() => supabase.auth.signOut()}
          className="eyebrow hover:text-text transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}

/* ================================= Bolt ================================== */

type Msg = { role: "user" | "assistant"; text: string; actions?: string[] };

function BoltBar() {
  const { refresh } = useData();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<Msg[]>([]);
  const router = useRouter();

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setOpen(true);
    const next = [...log, { role: "user" as const, text: q }];
    setLog(next);
    setBusy(true);
    try {
      const res = await fetch("/api/bolt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Request failed");
      setLog((l) => [...l, { role: "assistant", text: data.text, actions: data.actions }]);
      if (data.changed) {
        await refresh();
        router.refresh();
      }
    } catch (e: any) {
      setLog((l) => [...l, { role: "assistant", text: `Couldn't reach Bolt. ${e.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-b border-line bg-panel">
      <div className="px-6 py-3">
        <div className="bracket flex items-center gap-3 bg-[var(--raised)] border border-line px-3 py-2">
          <BoltMark size={24} />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask Bolt to find something, change something, or draft something…"
            className="!border-0 !bg-transparent !p-0 flex-1 !text-[13.5px]"
          />
          {busy ? (
            <span className="thinking num text-amber text-[15px] tracking-widest">
              <span>·</span><span>·</span><span>·</span>
            </span>
          ) : (
            <button
              onClick={send}
              className="eyebrow text-amber hover:brightness-125 disabled:opacity-40"
              disabled={!input.trim()}
            >
              Send
            </button>
          )}
          {log.length > 0 && (
            <button onClick={() => setOpen(!open)} className="eyebrow hover:text-text">
              {open ? "Hide" : "Show"}
            </button>
          )}
        </div>
      </div>

      {open && log.length > 0 && (
        <div className="px-6 pb-4 max-h-[42vh] overflow-y-auto">
          <div className="panel p-4 space-y-4">
            {log.map((m, i) => (
              <div key={i}>
                <div className="eyebrow mb-1 text-[10px]">{m.role === "user" ? "You" : "Bolt"}</div>
                <div className="text-[13.5px] leading-relaxed whitespace-pre-wrap">{m.text}</div>
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.actions.map((a, j) => (
                      <span
                        key={j}
                        className="num text-[10.5px] text-amber border border-[var(--amber)]/40 px-1.5 py-0.5"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="hairline pt-3 flex justify-end">
              <button onClick={() => setLog([])} className="eyebrow hover:text-text">
                Clear thread
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================= shell ================================= */

export default function Shell({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<any>(undefined);
  const [types, setTypes] = useState<ItemType[]>([]);
  const [views, setViews] = useState<SavedView[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    const [t, v, i, k] = await Promise.all([
      supabase.from("item_types").select("*").order("sort_order"),
      supabase.from("views").select("*").order("sort_order"),
      supabase.from("items").select("*").order("updated_at", { ascending: false }),
      supabase.from("tasks").select("*").order("sort_order"),
    ]);
    setTypes((t.data as any) ?? []);
    setViews((v.data as any) ?? []);
    setItems((i.data as any) ?? []);
    setTasks((k.data as any) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (session) refresh();
  }, [session, refresh]);

  if (session === undefined) {
    return <div className="min-h-screen flex items-center justify-center eyebrow">Loading</div>;
  }
  if (!session) return <Login />;

  return (
    <DataCtx.Provider value={{ types, views, items, tasks, loading, refresh }}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 min-w-0 flex flex-col">
          <BoltBar />
          <div className="flex-1 px-6 py-6">{children}</div>
        </main>
      </div>
    </DataCtx.Provider>
  );
}
