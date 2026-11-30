import { notFound } from "next/navigation";
import { getPlaylistsByCategory } from "@/lib/data";
import { CATEGORY_LABELS, Category } from "@/lib/types";
import { SubjectPage } from "@/components/SubjectPage";

const VALID_CATEGORIES: Category[] = ["talmud", "tanya", "jli", "mishnah", "tanach", "other"];

export function generateStaticParams() {
  return VALID_CATEGORIES.map((c) => ({ category: c }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const label = CATEGORY_LABELS[category as Category];
  return { title: label ? `${label} | Rabbi Levi Wolosow` : "Rabbi Levi Wolosow" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!VALID_CATEGORIES.includes(category as Category)) notFound();
  return <SubjectPage category={category as Category} playlists={getPlaylistsByCategory(category as Category)} />;
}
