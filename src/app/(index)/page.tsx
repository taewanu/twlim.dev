import { IndexItem } from "@/app/components/IndexItem";
import { IndexList } from "@/app/components/IndexList";
import { IndexSection } from "@/app/components/IndexSection";
import { LocalTime } from "@/app/components/LocalTime";
import { PreviewItem } from "@/app/components/PreviewItem";
import { TextLink } from "@/app/components/TextLink";
import { loadPlantedNotes } from "@/lib/garden";

export async function Home() {
  const notes = await loadPlantedNotes();

  return (
    <main className="mx-auto max-w-xl px-6 py-12 sm:py-20">
      <h1 className="fade-in font-serif text-3xl font-bold tracking-tight">Taewan Lim</h1>

      <div className="fade-in stagger-1 mt-12 space-y-5 text-base leading-relaxed tracking-tight font-reading">
        <p>
          I&apos;m a software developer based in Vancouver, Canada. I was born in Seoul, South
          Korea, where I worked at a fintech company building internal dashboards, a site for loan
          customers, and <TextLink href="/devtools">a VS Code extension for developers</TextLink>.
        </p>

        <p>
          Product management taught me to ask why a feature should exist before building it. I
          worked at a food delivery startup in Seoul before moving into engineering.
        </p>

        <p>
          Outside tech, I&apos;ve picked blueberries in Tasmania, made bath bombs at a Lush factory
          in Sydney, led beer tours in Seoul, and promoted a Korean theatre group at the Edinburgh
          Festival Fringe in Scotland.
        </p>
      </div>

      <IndexSection title="Experience" stagger={2}>
        <IndexList>
          <PreviewItem
            href="/devtools"
            title="Lendit Devtools"
            summary="VS Code extension for previewing and inspecting app screens"
            clip={{
              src: "/devtools/node-type-filter.mp4",
              poster: "/devtools/node-type-filter.jpg",
              width: 1200,
              height: 754,
            }}
          />
        </IndexList>
      </IndexSection>

      <IndexSection title="Projects" stagger={3}>
        <IndexList>
          <PreviewItem
            href="/sounds-abroad"
            title="Sounds Abroad"
            summary="3D globe for finding trending music by country"
            clip={{
              src: "/sounds-abroad/flick.mp4",
              poster: "/sounds-abroad/flick.jpg",
              width: 390,
              height: 844,
            }}
          />
          <IndexItem
            href="/garden/pr-review-agent"
            title="PR Review Agent"
            summary="Reviews my pull requests before I merge them, including changes to the reviewer itself"
          />
        </IndexList>
      </IndexSection>

      <IndexSection title={<TextLink href="/garden">Garden</TextLink>} stagger={4}>
        <IndexList>
          {notes.map(({ slug, meta }) => (
            <IndexItem
              key={slug}
              href={`/garden/${slug}`}
              title={meta.title}
              summary={<span className="capitalize">{meta.stage}</span>}
              aside={meta.tended}
            />
          ))}
        </IndexList>
      </IndexSection>

      <IndexSection title="Client work" stagger={5}>
        <IndexList>
          <IndexItem
            href="https://renewal.serene-renewal.pages.dev"
            title="Serene"
            summary="Website for a company that designs and builds signs"
          />
          <IndexItem
            href="https://turiya.kr"
            title="Turiya"
            summary="Shopify store selling work by artists and designers"
          />
        </IndexList>
      </IndexSection>

      <IndexSection title="Contact" stagger={6}>
        <p>
          <TextLink href="mailto:twlim.dev@gmail.com">Email</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="https://linkedin.com/in/taewanlim">LinkedIn</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="https://github.com/taewanu">GitHub</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="https://linktr.ee/wanu">Linktree</TextLink>
        </p>
      </IndexSection>

      <footer className="fade-in stagger-7 mt-12 flex justify-end">
        <LocalTime />
      </footer>
    </main>
  );
}

export default Home;
