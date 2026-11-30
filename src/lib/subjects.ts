// Subject metadata for the redesign: Hebrew names, tags, intros and the
// grouping used by the "All Classes" menu.
import { Category } from "./types";
import { getCategoryStats, getPlaylistsByCategory } from "./data";
import { orderPlaylists, playlistAnchor, playlistTitle, tanyaBookInfo } from "./titles";
import { BOOKS } from "./parsha";

export const SUBJECT_HEBREW: Partial<Record<Category, string>> = {
  parsha: "פרשת השבוע",
  tanya: "תניא",
  tanach: "תנ״ך",
  talmud: "תלמוד",
  mishnah: "משנה והלכה",
};

export const SUBJECT_TAG: Record<Category, string> = {
  parsha: "Chumash",
  tanya: "Chassidus",
  tanach: "Nach",
  talmud: "Gemara",
  mishnah: "Halacha",
  jli: "Courses",
  other: "Series",
};

export const SUBJECT_INTRO: Record<Category, string> = {
  parsha: "Classes on the weekly Torah portion, verse by verse.",
  tanya: "The foundational text of Chabad Chassidic philosophy, taught by Rabbi Levi chapter by chapter.",
  tanach: "The books of the Prophets, taught verse by verse, starting with Yehoshua.",
  talmud: "Tractate Sotah, learned daf by daf.",
  mishnah: "The laws of mikvah from the Rambam, chapter by chapter.",
  jli: "Jewish Learning Institute courses taught by Rabbi Levi.",
  other: "Special topic series and lectures.",
};

export const SUBJECT_UNIT: Record<Category, string> = {
  parsha: "parshiyos",
  tanya: "books of Tanya",
  tanach: "series",
  talmud: "tractate",
  mishnah: "series",
  jli: "courses",
  other: "series",
};

export function subjectHref(c: Category): string {
  return c === "parsha" ? "/parsha" : `/categories/${c}`;
}

export interface MenuLink {
  label: string;
  href: string;
}
export interface MenuColumn {
  key: string;
  title: string;
  hebrew: string | null;
  href: string;
  count: number;
  links: MenuLink[];
}

/** Columns of the "All Classes" dropdown. */
export function getMenuColumns(): MenuColumn[] {
  const stats = getCategoryStats();
  const count = (c: Category) => stats[c]?.videos ?? 0;
  const linksFor = (c: Category): MenuLink[] =>
    orderPlaylists(getPlaylistsByCategory(c)).map((p) => {
      const book = c === "tanya" ? tanyaBookInfo(p.name) : undefined;
      return {
        label: book ? `Book ${book.num} · ${book.title}` : playlistTitle(p),
        href: `/categories/${c}#${playlistAnchor(p)}`,
      };
    });
  return [
    {
      key: "parsha",
      title: "Weekly Parsha",
      hebrew: SUBJECT_HEBREW.parsha!,
      href: "/parsha",
      count: count("parsha"),
      links: BOOKS.map((b) => ({ label: b.englishName, href: `/parsha#${b.englishName.toLowerCase()}` })),
    },
    { key: "tanya", title: "Tanya", hebrew: SUBJECT_HEBREW.tanya!, href: "/categories/tanya", count: count("tanya"), links: linksFor("tanya") },
    { key: "tanach", title: "Tanach", hebrew: SUBJECT_HEBREW.tanach!, href: "/categories/tanach", count: count("tanach"), links: linksFor("tanach") },
    { key: "talmud", title: "Talmud", hebrew: SUBJECT_HEBREW.talmud!, href: "/categories/talmud", count: count("talmud"), links: linksFor("talmud") },
    {
      key: "more",
      title: "More classes",
      hebrew: null,
      href: "/categories",
      count: count("mishnah") + count("jli") + count("other"),
      links: [
        { label: "Mishnah & Halacha: Laws of Mikvah", href: "/categories/mishnah" },
        { label: "JLI courses", href: "/categories/jli" },
        { label: "Special series", href: "/categories/other" },
      ],
    },
  ];
}
