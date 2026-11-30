import Link from "next/link";
import { Category, CATEGORY_LABELS, Playlist } from "@/lib/types";
import { orderPlaylists, playlistSection } from "@/lib/titles";
import { SUBJECT_HEBREW, SUBJECT_INTRO, SUBJECT_TAG, SUBJECT_UNIT } from "@/lib/subjects";
import { SubjectContents } from "./SubjectContents";

/** One page per subject: intro on the left, the whole table of contents on the right. */
export function SubjectPage({ category, playlists, title }: { category: Category; playlists: Playlist[]; title?: string }) {
  const ordered = orderPlaylists(playlists);
  const sections = ordered.map(playlistSection);
  const total = ordered.reduce((n, p) => n + p.videos.length, 0);
  const first = sections[0]?.groups[0]?.rows[0]?.video;
  const heading = title ?? CATEGORY_LABELS[category];
  const hebrew = title ? null : SUBJECT_HEBREW[category];

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-5 text-sm" aria-label="Breadcrumb">
          <Link href="/categories" className="text-primary hover:underline">
            All Classes
          </Link>
          <span className="mx-1.5 text-muted">›</span>
          {title ? (
            <>
              <Link href={`/categories/${category}`} className="text-primary hover:underline">
                {CATEGORY_LABELS[category]}
              </Link>
              <span className="mx-1.5 text-muted">›</span>
              <span>{title}</span>
            </>
          ) : (
            <span>{heading}</span>
          )}
        </nav>

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
          <aside className="self-start rounded-3xl border border-border bg-surface p-6 lg:sticky lg:top-24">
            <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white">
              {SUBJECT_TAG[category]}
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight">{heading}</h1>
            {hebrew && (
              <p className="mt-1 font-hebrew text-2xl text-primary" dir="rtl" lang="he" style={{ textAlign: "left" }}>
                {hebrew}
              </p>
            )}
            <p className="mt-4 text-[15px] leading-relaxed text-muted">{SUBJECT_INTRO[category]}</p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-paper p-3">
                <p className="text-2xl font-extrabold">{total}</p>
                <p className="text-xs text-muted">classes</p>
              </div>
              <div className="rounded-2xl bg-paper p-3">
                <p className="text-2xl font-extrabold">{ordered.length}</p>
                <p className="text-xs text-muted">{ordered.length === 1 && SUBJECT_UNIT[category].endsWith("s") ? SUBJECT_UNIT[category].replace(/s$/, "").replace(/^books of/, "book of") : SUBJECT_UNIT[category]}</p>
              </div>
            </div>
            {first && (
              <a
                href={first.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center rounded-full bg-primary px-5 py-3.5 text-[16px] font-bold text-white transition-colors hover:bg-primary-dark"
              >
                Start from the beginning
              </a>
            )}
          </aside>

          <SubjectContents sections={sections} />
        </div>
      </div>
    </div>
  );
}
