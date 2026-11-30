"use client";

import { useMemo, useState } from "react";
import type { TocSection } from "@/lib/titles";

const PREVIEW_GROUPS = 8;

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function Row({ href, label, duration, big }: { href: string; label: string; duration: number; big?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex items-center gap-3 rounded-xl px-3 transition-colors hover:bg-mint-soft ${big ? "py-2.5" : "py-2"}`}
    >
      <span className={`flex shrink-0 items-center justify-center rounded-full bg-primary text-white ${big ? "h-8 w-8" : "h-7 w-7"}`}>
        <svg className="ml-0.5 h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 4v16l14-8z" />
        </svg>
      </span>
      <span className={`min-w-0 flex-1 ${big ? "text-[16px] font-semibold" : "text-[15px]"}`}>{label}</span>
      {duration > 0 && <span className="shrink-0 text-[13px] text-muted">{fmt(duration)}</span>}
    </a>
  );
}

export function SubjectContents({ sections }: { sections: TocSection[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(sections.map((s, i) => [s.id, i === 0]))
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return sections;
    const words = q.split(/\s+/);
    const hit = (text: string) => words.every((w) => text.toLowerCase().includes(w));
    return sections
      .map((s) => ({
        ...s,
        groups: s.groups
          .map((g) => (hit(`${s.title} ${g.title}`) ? g : { ...g, rows: g.rows.filter((r) => hit(`${s.title} ${g.title} ${r.label} ${r.video.title}`)) }))
          .filter((g) => g.rows.length > 0),
      }))
      .filter((s) => s.groups.length > 0);
  }, [q, sections]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-extrabold tracking-tight">Contents, in order</h2>
        <label className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 sm:w-80">
          <svg className="h-4 w-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5L21 21" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Find a chapter</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a chapter"
            className="w-full bg-transparent text-[16px] outline-none placeholder:text-muted"
          />
        </label>
      </div>

      {filtered.length === 0 && <p className="rounded-2xl border border-border bg-surface p-6 text-muted">Nothing matches “{query}”.</p>}

      <div className="space-y-3">
        {filtered.map((s) => {
          const isOpen = q ? true : open[s.id];
          const showAll = q || expanded[s.id] || s.groups.length <= PREVIEW_GROUPS + 2;
          const groups = showAll ? s.groups : s.groups.slice(0, PREVIEW_GROUPS);
          return (
            <section key={s.id} id={s.id} className="scroll-mt-24 rounded-2xl border border-border bg-surface">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen((o) => ({ ...o, [s.id]: !o[s.id] }))}
                className="flex w-full items-center gap-3 px-4 py-4 text-left sm:gap-5 sm:px-5"
              >
                {s.overline && (
                  <span className="hidden shrink-0 text-xs font-bold uppercase tracking-[0.16em] text-primary sm:inline">{s.overline}</span>
                )}
                <span className="min-w-0 flex-1">
                  {s.overline && <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-primary sm:hidden">{s.overline}</span>}
                  <span className="text-[18px] font-bold">{s.title}</span>
                </span>
                {s.hebrew && (
                  <span className="hidden font-hebrew text-[17px] text-muted md:inline" dir="rtl" lang="he">
                    {s.hebrew}
                  </span>
                )}
                <span className="shrink-0 text-sm text-muted">{s.classCount} classes</span>
                <svg className={`h-4 w-4 shrink-0 text-primary transition-transform ${isOpen ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {isOpen && (
                <div className="px-2 pb-4 sm:px-3">
                  {groups.map((g) =>
                    g.rows.length === 1 ? (
                      <Row key={g.rows[0].video.id} href={g.rows[0].video.url} label={g.rows[0].label} duration={g.rows[0].video.duration} big />
                    ) : (
                      <div key={g.title} className="pt-2">
                        <div className="flex items-baseline justify-between px-3 pb-1 pt-2">
                          <h3 className="text-[16px] font-bold">{g.title}</h3>
                          <span className="text-[13px] text-muted">{g.rows.length} parts</span>
                        </div>
                        <div className="pl-3">
                          {g.rows.map((r) => (
                            <Row key={r.video.id} href={r.video.url} label={r.label} duration={r.video.duration} />
                          ))}
                        </div>
                      </div>
                    )
                  )}
                  {!showAll && (
                    <button
                      type="button"
                      onClick={() => setExpanded((e) => ({ ...e, [s.id]: true }))}
                      className="mx-auto mt-3 block rounded-full px-4 py-2 text-[16px] font-bold text-primary hover:bg-mint-soft"
                    >
                      Show all {s.groups.length} {s.unit} ▾
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
