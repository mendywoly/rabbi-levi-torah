import { notFound } from "next/navigation";
import { getAllPlaylists, getPlaylistBySlug, slugify } from "@/lib/data";
import { Category } from "@/lib/types";
import { playlistTitle } from "@/lib/titles";
import { SubjectPage } from "@/components/SubjectPage";

export function generateStaticParams() {
  const playlists = getAllPlaylists().filter((p) => p.category !== "parsha");
  return playlists.map((p) => ({ category: p.category, slug: slugify(p.name) }));
}

export default async function CategoryPlaylistPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const playlist = getPlaylistBySlug(slug);
  if (!playlist || playlist.category !== category) notFound();
  return <SubjectPage category={category as Category} playlists={[playlist]} title={playlistTitle(playlist)} />;
}
