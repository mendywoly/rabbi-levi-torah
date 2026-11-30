// PostHog analytics. Next.js runs this file in the browser before the app
// starts, on every page.
//
// It sends to the same PostHog project as TorahRecordings.com (project
// 772519), so the two sites can be compared side by side. Every event from
// this site carries site = "rabbilevi" (and PostHog's own $host), so the two
// can also be told apart.
//
// Events, named and shaped like TorahRecordings.com's so one chart covers both:
//   $pageview       every page, including in-app navigation
//   play            a click on a class (every class opens on YouTube)
//   whatsapp_click / email_click / call_click / donate_click
//
// The key below is a public, write-only key. It is meant to sit in page source.
import posthog from "posthog-js";

const POSTHOG_KEY = "phc_q9XgK6WahbM9vkVhqQSFB4sQviN2SV72HUT9F2x7xRPG";
const POSTHOG_HOST = "https://us.i.posthog.com";

try {
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    // Count client-side navigations as pageviews, not just full loads.
    capture_pageview: "history_change",
    capture_pageleave: true,
    // Anonymous visitors only, like TorahRecordings.com. Keeps PostHog on its
    // cheapest event tier.
    person_profiles: "identified_only",
  });
  posthog.register({ site: "rabbilevi" });
} catch {
  /* analytics must never break the page */
}

function send(name: string, props: Record<string, unknown>) {
  try {
    posthog.capture(name, props);
  } catch {
    /* ignore */
  }
}

function classify(href: string): string | null {
  const h = href.toLowerCase();
  if (h.startsWith("tel:")) return "call_click";
  if (h.startsWith("mailto:")) return "email_click";
  if (/^https?:\/\/(chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//.test(h))
    return "whatsapp_click";
  if (/donat|zeffy\.com/.test(h)) return "donate_click";
  return null;
}

function youtubeId(href: string): string | null {
  const m = href.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (e) => {
      const target = e.target as Element | null;
      const a = target?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const linkText = (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100);
      const pagePath = window.location.pathname;

      const videoId = youtubeId(href);
      if (videoId) {
        // Class titles on their own are often just "Lesson 2", so name the
        // class "<series> — <title>". The name list loads only on a click.
        import("@/lib/videoNames")
          .then(({ videoName }) => videoName(videoId))
          .catch(() => null)
          .then((name) => {
            send("play", {
              audio_title: (name || linkText).slice(0, 100),
              player: "YouTube link",
              video_id: videoId,
              link_url: href,
              page_path: pagePath,
            });
          });
        return;
      }

      const name = classify(href);
      if (name) send(name, { link_url: href, link_text: linkText, page_path: pagePath });
    },
    true,
  );
}
