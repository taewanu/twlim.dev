import type { Metadata } from "next";
import Link from "next/link";

import { IndexItem } from "@/app/components/IndexItem";
import { loadPlantedNotes } from "@/lib/garden";

export const metadata: Metadata = {
  title: "Garden · Taewan Lim",
  description: "Notes on what I'm building and learning, published before they're finished.",
};

export async function Garden() {
  const notes = await loadPlantedNotes();
  const topics = [...new Set(notes.flatMap((note) => note.meta.topics))].toSorted();

  return (
    <main className="mx-auto max-w-article px-6 pt-20 pb-50 text-article tracking-tight font-reading">
      <Link href="/" className="-my-3 mb-4 inline-block py-3 pr-3 text-meta text-muted">
        ← Home
      </Link>
      <h1 className="font-serif text-heading tracking-tight">Garden</h1>
      <p className="mt-1.5 mb-11 text-meta text-muted">
        Notes I publish before they&apos;re finished.{" "}
        <Link href="/garden/about" className="underline underline-offset-2">
          How to read this garden
        </Link>
      </p>

      {topics.map((topic) => (
        <section key={topic} className="mb-10">
          <h2 className="font-serif text-heading font-bold tracking-tight">{topic}</h2>
          <ul className="mt-3 space-y-[0.4rem]">
            {notes
              .filter((note) => note.meta.topics.includes(topic))
              .map(({ slug, meta }) => (
                <IndexItem
                  key={slug}
                  href={`/garden/${slug}`}
                  title={meta.title}
                  summary={<span className="capitalize">{meta.stage}</span>}
                />
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

export default Garden;
