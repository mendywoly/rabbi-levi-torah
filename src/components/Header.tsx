"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuColumn } from "@/lib/subjects";

interface ThisWeek {
  name: string;
  count: number;
  href: string;
}

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export function Header({
  columns,
  totalClasses,
  thisWeek,
}: {
  columns: MenuColumn[];
  totalClasses: number;
  thisWeek: ThisWeek | null;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false); // phone drawer
  const [megaOpen, setMegaOpen] = useState(false); // desktop dropdown
  const [openSubject, setOpenSubject] = useState<string | null>(null); // phone accordion
  const megaRef = useRef<HTMLDivElement>(null);

  // Close menus on navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setMegaOpen(false);
  }

  // Close the desktop dropdown on Escape or a click outside
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [megaOpen]);

  // Lock page scroll behind the phone drawer
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const classesActive = megaOpen || pathname.startsWith("/categories");
  const navLink = (href: string, active: boolean) =>
    `rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${
      active ? "bg-mint-soft text-primary" : "text-foreground hover:bg-paper"
    }`;

  return (
    <header ref={megaRef} className="sticky top-0 z-50 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <img src="/rabbi-levi-bubble.png" alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
          <div>
            <p className="text-lg font-bold leading-tight tracking-tight text-foreground">Rabbi Levi Wolosow</p>
            <p className="text-xs text-muted">Torah classes</p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <Link href="/" className={navLink("/", isActive("/"))}>
            Home
          </Link>
          <Link href="/parsha" className={navLink("/parsha", isActive("/parsha"))}>
            Weekly Parsha
          </Link>
          <button
            type="button"
            aria-expanded={megaOpen}
            aria-controls="all-classes-menu"
            onClick={() => setMegaOpen((o) => !o)}
            className={`${navLink("/categories", classesActive)} inline-flex items-center gap-1.5`}
          >
            All Classes <Chevron open={megaOpen} />
          </button>
          <Link href="/about" className={navLink("/about", isActive("/about"))}>
            About
          </Link>
        </nav>

        {/* Phone menu button */}
        <button
          className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <svg className="h-7 w-7 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Desktop "All Classes" dropdown */}
      {megaOpen && (
        <div
          id="all-classes-menu"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setMegaOpen(false)}
          className="absolute inset-x-0 top-full hidden border-b border-border bg-surface shadow-[0_24px_40px_rgba(16,32,27,0.12)] md:block">
          <div className="mx-auto max-w-6xl px-6 pb-6 pt-8">
            <div className="grid grid-cols-5 gap-6">
              {columns.map((col) => (
                <div key={col.key}>
                  <Link href={col.href} className="flex items-baseline justify-between gap-2 whitespace-nowrap border-b-2 border-primary pb-2">
                    <span className="text-[16px] font-bold text-primary">{col.title}</span>
                    {col.hebrew && (
                      <span className="font-hebrew text-[14px] text-muted" dir="rtl" lang="he">
                        {col.hebrew}
                      </span>
                    )}
                  </Link>
                  <p className="mb-2 mt-2.5 text-xs font-semibold text-muted">{col.count} classes</p>
                  <ul className="space-y-1">
                    {col.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="block py-1 text-[15px] text-foreground hover:text-primary hover:underline">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              {thisWeek ? (
                <div className="flex items-center gap-3 text-sm text-muted">
                  This week:
                  <Link href={thisWeek.href} className="rounded-full border border-border px-4 py-2 font-semibold text-foreground hover:border-primary">
                    {thisWeek.name} · {thisWeek.count} classes
                  </Link>
                </div>
              ) : (
                <span />
              )}
              <Link href="/categories" className="text-[15px] font-bold text-primary hover:underline">
                See all {totalClasses}+ classes →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Phone drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <Link href="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
                <img src="/rabbi-levi-bubble.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
                <span className="text-lg font-bold">Rabbi Levi Wolosow</span>
              </Link>
              <button className="flex h-11 w-11 items-center justify-center" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 px-4 pt-4">
              <Link href="/" onClick={() => setMenuOpen(false)} className="rounded-full border border-border px-4 py-2.5 text-[15px] font-semibold">
                Home
              </Link>
              {thisWeek && (
                <Link href={thisWeek.href} onClick={() => setMenuOpen(false)} className="rounded-full bg-primary px-4 py-2.5 text-[15px] font-semibold text-white">
                  This week: {thisWeek.name}
                </Link>
              )}
              <Link href="/about" onClick={() => setMenuOpen(false)} className="rounded-full border border-border px-4 py-2.5 text-[15px] font-semibold">
                About
              </Link>
            </div>
            <p className="px-4 pb-2 pt-5 text-xs font-bold uppercase tracking-[0.18em] text-muted">All classes</p>
            <div className="space-y-2.5 px-4 pb-8">
              {columns.map((col) => {
                const open = openSubject === col.key;
                return (
                  <div key={col.key} className={`rounded-2xl border ${open ? "border-mint bg-mint-soft/40" : "border-border"}`}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenSubject(open ? null : col.key)}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                    >
                      <span>
                        <span className="text-[16px] font-bold text-primary">{col.title}</span>
                        <span className="text-xs text-muted"> · {col.count} classes</span>
                      </span>
                      <span className="text-primary">
                        <Chevron open={open} />
                      </span>
                    </button>
                    {open && (
                      <ul className="mx-4 mb-3 border-t border-border">
                        <li>
                          <Link href={col.href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-border py-3 text-[15px] font-semibold text-primary">
                            {col.title === "More classes" ? "All subjects" : `All ${col.title} classes`} <span aria-hidden="true">›</span>
                          </Link>
                        </li>
                        {col.links.map((l) => (
                          <li key={l.href}>
                            <Link href={l.href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-border py-3 text-[15px] last:border-0">
                              {l.label} <span className="text-muted" aria-hidden="true">›</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
