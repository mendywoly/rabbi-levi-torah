import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <img src="/rabbi-levi-bubble.png" alt="" width={56} height={56} className="h-14 w-14 rounded-full" />
          <p className="text-sm text-muted">
            Dedicated to the memory of{" "}
            <span className="font-semibold text-primary">Rabbi Levi Yitzchok Wolosow</span>{" "}
            <span className="text-primary">z”l</span>
          </p>
          <p className="text-xs text-muted">5 Shevat 5785 &middot; February 3, 2025</p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted">
            <Link href="/parsha" className="hover:text-primary">
              Weekly Parsha
            </Link>
            <Link href="/categories" className="hover:text-primary">
              All Classes
            </Link>
            <a href="https://www.youtube.com/@rabbileviwolosow9285" target="_blank" rel="noopener noreferrer" className="hover:text-primary">
              YouTube Channel
            </a>
          </div>
          <a
            href="https://www.torahrecordings.com/"
            target="_blank"
            rel="noopener"
            className="mt-1 inline-flex items-center gap-2 rounded-full border border-primary px-4 py-2 text-sm font-bold text-primary hover:bg-mint-soft"
          >
            More Torah from Rabbi Chaim Wolosow at TorahRecordings.com <span aria-hidden="true">↗</span>
          </a>
          <p className="text-xs text-muted/70">
            &quot;When you spoke with him, you felt that he placed you at the center of the universe.&quot;
          </p>
        </div>
      </div>
    </footer>
  );
}
