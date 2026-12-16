import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pages } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: pages[(await params).slug]?.title ?? "Page" };
}

export default async function StaticPage({ params }: Props) {
  const page = pages[(await params).slug];
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-5xl md:text-6xl">{page.title}</h1>
      <div className="mt-8 space-y-4 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:mt-8 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_a]:underline [&_table]:w-full [&_table]:text-sm [&_th]:text-left [&_th]:border-b-2 [&_th]:border-ink [&_th]:py-2 [&_td]:border-b [&_td]:border-line [&_td]:py-2">
        {page.body}
      </div>
    </div>
  );
}
