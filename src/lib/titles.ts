// Turns the raw YouTube titles into names people can read, and groups the
// classes of a subject into an ordered table of contents
// (e.g. "Chapter 4a, 4b, 4c" becomes "Chapter 4 · 3 parts").

import { Playlist, Video } from "./types";

const BOOK_TO_CHUMASH: Record<string, string> = {
  Genesis: "Bereishis",
  Exodus: "Shemos",
  Leviticus: "Vayikra",
  Numbers: "Bamidbar",
  Deuteronomy: "Devarim",
};

/** "Genesis 37_1-37_11" -> "Bereishis 37:1–11"; "Genesis 39_7-40_23" -> "Bereishis 39:7–40:23". */
export function parshaClassTitle(title: string): string {
  const m = title.match(
    /^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy)\s+(\d+)_(\d+)\s*-\s*(\d+)_(\d+)\s*$/
  );
  if (!m) return title.replace(/^Breishis\b/, "Bereishis");
  const [, book, c1, v1, c2, v2] = m;
  const name = BOOK_TO_CHUMASH[book];
  return c1 === c2
    ? `${name} ${c1}:${v1}–${v2}`
    : `${name} ${c1}:${v1}–${c2}:${v2}`;
}

export interface TocRow {
  video: Video;
  label: string;
}

export interface TocGroup {
  /** Heading such as "Chapter 4"; when the group has one class it is shown as a single row. */
  title: string;
  rows: TocRow[];
}

export interface TocSection {
  id: string; // anchor, e.g. "book-1"
  overline: string | null; // e.g. "Book 1"
  title: string;
  hebrew: string | null;
  unit: string; // "chapters", "daf", ...
  groups: TocGroup[];
  classCount: number;
}

const LETTER_PART: Record<string, number> = { a: 1, b: 2, c: 3, d: 4, e: 5 };

interface Parsed {
  key: number; // sort key of the group (chapter number; -1 for introductions)
  groupTitle: string;
  sub: number; // sort key inside the group
  label: string; // label when shown as a part
  singleLabel?: string; // label when the group has only this class
}

function partLabel(letters: string): { sub: number; label: string } {
  const l = letters.toLowerCase().replace(/\s+/g, "");
  if (/^a&b$/.test(l)) return { sub: 1, label: "Parts 1–2" };
  const n = LETTER_PART[l] ?? 0;
  return { sub: n, label: n ? `Part ${n}` : "Class" };
}

function parseTanya(title: string, word: "Chapter" | "Letter"): Parsed {
  const t = title.trim();
  // Introductions
  if (/^Introduction and Approbation to Tanya$/i.test(t))
    return { key: -1, groupTitle: "Introduction", sub: 1, label: "Introduction and approbations" };
  if (/Approbation #2.*sons/i.test(t))
    return { key: -1, groupTitle: "Introduction", sub: 2, label: "Approbation by the Alter Rebbe’s sons" };
  let m = t.match(/^Introduction by the Alter Rebbe #(\d)/i);
  if (m)
    return { key: -1, groupTitle: "Introduction", sub: 2 + Number(m[1]), label: `The Alter Rebbe’s introduction, part ${m[1]}` };
  if (/^Introduction/i.test(t))
    return { key: -1, groupTitle: "Introduction", sub: 1, label: "Introduction" };

  m = t.match(/(?:Chapter|Letter)\s+(\d+)\s*(.*)$/i);
  if (!m) return { key: 999, groupTitle: t, sub: 0, label: t };
  const num = Number(m[1]);
  const rest = m[2].trim();
  const groupTitle = `${word} ${num}`;
  if (!rest) return { key: num, groupTitle, sub: 1, label: "Class", singleLabel: groupTitle };
  const newer = rest.match(/\(newer class (\d{4})\)/i);
  if (newer) return { key: num, groupTitle, sub: 9, label: `Newer class (${newer[1]})` };
  const p = partLabel(rest);
  return { key: num, groupTitle, sub: p.sub, label: p.label, singleLabel: groupTitle };
}

function parseSotah(title: string): Parsed {
  const t = title.replace(/^Talmud_\s*/i, "").replace(/^Sotah\s*/i, "").trim();
  const m = t.match(/^(\d+)([ab])?(\d)?(.*)$/i);
  if (!m) return { key: 999, groupTitle: title, sub: 0, label: title };
  const daf = Number(m[1]);
  const amud = m[2]?.toLowerCase() ?? "";
  const piece = m[3];
  const rest = m[4].trim();
  let label = `Daf ${daf}${amud}`;
  if (piece) label += `, part ${piece}`;
  const range = rest.match(/^(?:and|&)\s*(\d+[ab])$/i);
  if (range) label = `Daf ${daf}${amud}–${range[1]}`;
  const sub = (amud === "b" ? 10 : amud === "a" ? 0 : 0) + (piece ? Number(piece) : 0) + (range ? 5 : 0);
  return { key: daf, groupTitle: `Daf ${daf}`, sub, label, singleLabel: label };
}

function parseVerses(title: string): Parsed {
  const t = title.replace(/^Joshua\s*-\s*/i, "").trim();
  let m = t.match(/^Chapter\s+(\d+)\s+verse\s+(\d+)\s*-\s*Chapter\s+(\d+)\s+verse\s+(\d+)/i);
  if (m)
    return { key: Number(m[1]), groupTitle: `Chapter ${m[1]}`, sub: Number(m[2]), label: `${m[1]}:${m[2]}–${m[3]}:${m[4]}`, singleLabel: `${m[1]}:${m[2]}–${m[3]}:${m[4]}` };
  m = t.match(/^Chapter\s+(\d+)\s*-?\s*verses?\s+(\d+)\s*-\s*(\d+)/i);
  if (m)
    return { key: Number(m[1]), groupTitle: `Chapter ${m[1]}`, sub: Number(m[2]), label: `Verses ${m[2]}–${m[3]}`, singleLabel: `Chapter ${m[1]}, verses ${m[2]}–${m[3]}` };
  m = t.match(/^(?:Mikvaot\s*-\s*)?Chapter\s+(\d+)\s*$/i);
  if (m) return { key: Number(m[1]), groupTitle: `Chapter ${m[1]}`, sub: 0, label: "Class", singleLabel: `Chapter ${m[1]}` };
  return { key: 999, groupTitle: t, sub: 0, label: t, singleLabel: t };
}

function groupParsed(videos: Video[], parse: (t: string) => Parsed): TocGroup[] {
  const byGroup = new Map<string, { key: number; items: { p: Parsed; v: Video; i: number }[] }>();
  videos.forEach((v, i) => {
    const p = parse(v.title);
    const g = byGroup.get(p.groupTitle) ?? { key: p.key, items: [] };
    g.items.push({ p, v, i });
    byGroup.set(p.groupTitle, g);
  });
  return [...byGroup.entries()]
    .sort((a, b) => a[1].key - b[1].key || a[1].items[0].i - b[1].items[0].i)
    .map(([title, g]) => {
      const items = g.items.sort((a, b) => a.p.sub - b.p.sub || a.i - b.i);
      if (items.length === 1) {
        const only = items[0];
        return { title: only.p.singleLabel ?? only.p.label, rows: [{ video: only.v, label: only.p.singleLabel ?? only.p.label }] };
      }
      // An unlettered class next to lettered ones ("Chapter 6" + "Chapter 6b") is part 1.
      return { title, rows: items.map((x) => ({ video: x.v, label: x.p.label === "Class" ? "Part 1" : x.p.label })) };
    });
}

function flat(videos: Video[], label: (t: string) => string = (t) => t): TocGroup[] {
  return videos.map((v) => ({ title: label(v.title), rows: [{ video: v, label: label(v.title) }] }));
}

const TANYA_BOOKS: { match: RegExp; num: number; title: string; hebrew: string; word: "Chapter" | "Letter" }[] = [
  { match: /Book 1/, num: 1, title: "Likkutei Amarim", hebrew: "ליקוטי אמרים", word: "Chapter" },
  { match: /Book 2/, num: 2, title: "Shaar Hayichud Vehaemunah", hebrew: "שער היחוד והאמונה", word: "Chapter" },
  { match: /Book 3/, num: 3, title: "Igeres Hateshuvah", hebrew: "אגרת התשובה", word: "Chapter" },
  { match: /Book 5/, num: 5, title: "Kuntres Acharon", hebrew: "קונטרס אחרון", word: "Letter" },
];

export function tanyaBookInfo(playlistName: string) {
  return TANYA_BOOKS.find((b) => b.match.test(playlistName));
}

export function playlistAnchor(p: Playlist): string {
  const book = p.category === "tanya" ? tanyaBookInfo(p.name) : undefined;
  if (book) return `book-${book.num}`;
  return p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Display name of a playlist (Tanya books get their consistent spelling). */
export function playlistTitle(p: Playlist): string {
  const book = p.category === "tanya" ? tanyaBookInfo(p.name) : undefined;
  if (book) return book.title;
  if (p.name === "Talmud Sota") return "Sotah";
  if (p.name === "Laws of Mikvah by the Rambam") return "Laws of Mikvah";
  return p.name.replace(/^JLI:\s*/, "");
}

export function playlistSection(p: Playlist): TocSection {
  const base = { id: playlistAnchor(p), classCount: p.videos.length };
  if (p.category === "tanya") {
    const book = tanyaBookInfo(p.name);
    if (book)
      return {
        ...base,
        overline: `Book ${book.num}`,
        title: book.title,
        hebrew: book.hebrew,
        unit: book.word === "Letter" ? "letters" : "chapters",
        groups: groupParsed(p.videos, (t) => parseTanya(t, book.word)),
      };
  }
  if (p.category === "talmud")
    return { ...base, overline: "Tractate", title: "Sotah", hebrew: "סוטה", unit: "daf", groups: groupParsed(p.videos, parseSotah) };
  if (p.category === "tanach")
    return { ...base, overline: null, title: p.name, hebrew: p.name === "Yehoshua" ? "יהושע" : "תנ״ך", unit: "chapters", groups: groupParsed(p.videos, parseVerses) };
  if (p.category === "mishnah")
    return { ...base, overline: "Rambam", title: "Laws of Mikvah", hebrew: "הלכות מקוואות", unit: "chapters", groups: groupParsed(p.videos, parseVerses) };
  if (p.category === "parsha")
    return { ...base, overline: null, title: p.name, hebrew: null, unit: "classes", groups: flat(p.videos, parshaClassTitle) };
  return { ...base, overline: p.category === "jli" ? "JLI course" : null, title: playlistTitle(p), hebrew: null, unit: "classes", groups: flat(p.videos) };
}

/** Sort playlists of a subject into reading order (Tanya Book 1, 2, 3, 5). */
export function orderPlaylists(playlists: Playlist[]): Playlist[] {
  return [...playlists].sort((a, b) => {
    const ka = a.category === "tanya" ? tanyaBookInfo(a.name)?.num ?? 99 : 0;
    const kb = b.category === "tanya" ? tanyaBookInfo(b.name)?.num ?? 99 : 0;
    return ka - kb;
  });
}
