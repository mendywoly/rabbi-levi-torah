// Video id -> "<series> — <title>", for analytics. Loaded on demand by
// instrumentation-client.ts, so the class list isn't in every page's bundle.
import { getAllPlaylists } from "@/lib/data";

let names: Map<string, string> | null = null;

export function videoName(id: string): string | null {
  if (!names) {
    names = new Map();
    for (const p of getAllPlaylists()) {
      for (const v of p.videos) {
        if (!names.has(v.id)) names.set(v.id, `${p.name} — ${v.title}`);
      }
    }
  }
  return names.get(id) ?? null;
}
