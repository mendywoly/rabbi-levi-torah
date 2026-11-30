import Link from "next/link";
import { getCategoryStats, getTotalVideoCount, getPlaylistByName, slugify } from "@/lib/data";
import { CATEGORY_LABELS, Category } from "@/lib/types";
import { getCurrentParsha } from "@/lib/currentParsha";
import { formatDuration } from "@/lib/parsha";
import { parshaClassTitle } from "@/lib/titles";
import { SUBJECT_HEBREW, subjectHref } from "@/lib/subjects";
import { SeferLetters } from "@/components/SeferLetters";

const DAILY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"];
const PHONE_PREVIEW = 4;

// Re-render hourly so the current parsha rolls over without a redeploy.
export const revalidate = 3600;

const Icon = {
  play: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none" />
    </svg>
  ),
  book: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5.5c3-1.5 6-1.5 9 .5v13c-3-2-6-2-9-.5zM21 5.5c-3-1.5-6-1.5-9 .5v13c3-2 6-2 9-.5z" />
    </svg>
  ),
  pin: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  ),
};

function PlayDot({ size = "h-11 w-11" }: { size?: string }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors group-hover:bg-primary-light`}>
      <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6 4v16l14-8z" />
      </svg>
    </span>
  );
}

export default function Home() {
  const totalVideos = getTotalVideoCount();
  const stats = getCategoryStats();
  const parsha = getCurrentParsha();
  const playlist = parsha ? getPlaylistByName(parsha.name) : undefined;

  const subjects = (Object.keys(CATEGORY_LABELS) as Category[])
    .filter((c) => stats[c])
    .sort((a, b) => stats[b].videos - stats[a].videos);

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-primary to-[#0a3a30] px-4 py-12 text-white sm:px-6 md:py-16">
        <SeferLetters />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 text-center md:flex-row md:items-center md:gap-12 md:text-left">
          <div className="shrink-0 rounded-full bg-white/20 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
            <img
              src="/rabbi-levi-bubble.png"
              alt="Rabbi Levi Wolosow"
              width={272}
              height={272}
              className="h-44 w-44 rounded-full border-2 border-primary bg-white object-cover md:h-68 md:w-68"
            />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-mint md:text-sm">Continuing his Torah legacy</p>
            <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-tight md:text-5xl lg:text-[56px]">
              Rabbi Levi Yitzchok Wolosow <span className="text-mint">z”l</span>
            </h1>
            <p className="text-base text-white/85 md:text-lg">
              1981 – 5 Shevat 5785<span className="hidden sm:inline"> (February 3, 2025)</span>
            </p>
            <p className="hidden max-w-2xl text-[17px] leading-relaxed text-white/85 sm:block">
              Director of Adult Education at Chabad of Western Monmouth County, Manalapan, NJ. A beloved teacher, father of
              eight, and quintessential Chabad Rabbi who completed the entire Talmud by age 40 and left behind over {totalVideos}{" "}
              recorded Torah classes for the world.
            </p>
            <ul className="mt-2 flex flex-wrap justify-center gap-2.5 md:justify-start">
              <li className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-[15px] font-semibold">
                <span className="hidden text-mint sm:inline">{Icon.play}</span>
                {totalVideos}+ <span className="font-normal sm:font-semibold">classes<span className="hidden sm:inline"> recorded</span></span>
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-[15px] font-semibold">
                <span className="hidden text-mint sm:inline">{Icon.book}</span>
                18 <span className="font-normal sm:font-semibold">years<span className="hidden sm:inline"> of</span> teaching</span>
              </li>
              <li className="hidden items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-[15px] font-semibold sm:flex">
                <span className="text-mint">{Icon.pin}</span>
                Manalapan, New Jersey
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* This week's parsha */}
      {parsha && playlist && (
        <section className="px-4 pb-4 pt-10 sm:px-6 md:pt-14">
          <div className="mx-auto max-w-6xl">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">This week&apos;s parsha</p>
                <h2 className="mt-2 flex items-baseline gap-3 text-4xl font-extrabold tracking-tight">
                  {parsha.name}
                  <span className="font-hebrew text-3xl font-medium text-primary" dir="rtl" lang="he">
                    {parsha.hebrew}
                  </span>
                </h2>
              </div>
              <Link href={`/parsha/${slugify(parsha.name)}`} className="hidden text-[15px] font-bold text-primary hover:underline sm:inline">
                All {playlist.videos.length} classes →
              </Link>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {playlist.videos.map((video, i) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group items-center gap-4 rounded-2xl border border-border bg-surface px-4 py-4 transition-all hover:border-primary/40 hover:shadow-md ${
                    i >= PHONE_PREVIEW ? "hidden sm:flex" : "flex"
                  }`}
                >
                  <PlayDot />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-light">
                      {i < DAILY_LABELS.length ? DAILY_LABELS[i] : `Class ${i + 1}`}
                    </p>
                    <p className="truncate text-[17px] font-semibold">{parshaClassTitle(video.title)}</p>
                  </div>
                  {video.duration > 0 && <span className="shrink-0 text-sm text-muted">{formatDuration(video.duration)}</span>}
                </a>
              ))}
            </div>
            <Link href={`/parsha/${slugify(parsha.name)}`} className="mt-5 block text-center text-lg font-bold text-primary sm:hidden">
              See all {playlist.videos.length} →
            </Link>
          </div>
        </section>
      )}

      {/* Browse by subject */}
      <section className="px-4 py-12 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-6 text-3xl font-extrabold tracking-tight">Browse his classes</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {subjects.map((c) => (
              <Link
                key={c}
                href={subjectHref(c)}
                className="group flex min-h-28 flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-all hover:border-primary/40 hover:shadow-md sm:p-5"
              >
                <div>
                  <h3 className="text-lg font-bold leading-snug group-hover:text-primary sm:text-xl">{CATEGORY_LABELS[c]}</h3>
                  {SUBJECT_HEBREW[c] && (
                    <p className="mt-0.5 font-hebrew text-lg text-primary" dir="rtl" lang="he" style={{ textAlign: "left" }}>
                      {SUBJECT_HEBREW[c]}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted">{stats[c].videos} classes</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="border-t border-border bg-surface px-4 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-primary">About Rabbi Levi</h2>
          <div className="space-y-4 text-[15px] leading-relaxed text-foreground/80">
            <p>
              The second of twelve children, Levi Yitzchak Wolosow was raised in Sharon, Massachusetts, where his parents Rabbi
              Chaim and Sara Wolosow have served as Chabad-Lubavitch emissaries since 1980. He studied at Oholei Torah in Crown
              Heights and received smicha from Central Yeshiva Tomchei Tmimim Lubavitch.
            </p>
            <p>
              After marrying Chanale Chazanow in 2006, the couple settled in Manalapan, NJ. Rabbi Levi served as Director of
              Adult Education at Chabad of Western Monmouth County, teaching classes on Torah, Halacha, and Chassidus. He was
              known for Project Rosh — an innovative High Holiday service that attracted nearly 1,000 participants.
            </p>
            <p>
              Members of the community he served for 18 years recall that he was kind, learned, patient, outgoing, sincere, and
              humble. When two children in the community were orphaned, the Wolosows adopted them as their own, raising them
              alongside their six biological children.
            </p>
          </div>
          <Link href="/about" className="mt-6 inline-block rounded-full border border-primary px-5 py-2.5 text-sm font-bold text-primary hover:bg-mint-soft">
            Read more →
          </Link>
        </div>
      </section>
    </div>
  );
}
