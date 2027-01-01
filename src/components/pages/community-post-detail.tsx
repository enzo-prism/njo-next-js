import type { ReactNode } from "react";
import { PhotoStory } from "@/components/PhotoStory";
import { ReinventionFilm } from "@/components/ReinventionFilm";
import Link from "next/link";
import { EpisodePlayer } from "@/components/episode-player";
import { CalendarDays } from "lucide-react";
import { CommunityPostGraphic } from "@/components/community-post-graphic";
import { withIrReplaceableTitle } from "@/components/irreplaceable-book-title";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CONTACT_PATH } from "@/config/site";
import {
  getCommunityPostArchiveLinks,
  getCommunityPostCategory,
  getCommunityPostLinks,
  type CommunityPost,
} from "@/data/community-posts";
import { eventPrograms } from "@/data/events";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function CommunityPostParagraph({ children }: { children: ReactNode }) {
  return <p className="max-w-[54ch] break-words [overflow-wrap:anywhere]">{children}</p>;
}

export default function CommunityPostDetailPage({ post }: { post: CommunityPost }) {
  const matchingEvent = eventPrograms.find((program) => program.slug === post.slug);
  const postLinks = getCommunityPostLinks(post);

  return (
    <Container className="py-10 sm:py-14">
      <article className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-5">
          <Badge variant="secondary" className="text-[13px] uppercase tracking-wide">
            {getCommunityPostCategory(post)}
          </Badge>
          <h1 className="text-balance font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {withIrReplaceableTitle(post.title)}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {withIrReplaceableTitle(post.description)}
          </p>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4" /> Published {formatDate(post.publishedAt)}
          </p>
        </header>

        {post.moments ? (
          <PhotoStory moments={post.moments} />
        ) : post.slug === "reinvention" ? (
          <ReinventionFilm />
        ) : post.imageLayout === "stacked-hero" && post.images?.length ? (
          <div className="space-y-5">
            {post.images.map((image, index) => (
              <figure
                key={image.src}
                className={`overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm ${
                  index === 0 ? "" : "mx-auto w-[80%] sm:w-[60%] max-w-[538px]"
                }`}
              >
                <CommunityPostGraphic
                  image={image}
                  priority={index === 0}
                  sizes={
                    index === 0
                      ? "(max-width: 768px) 100vw, 896px"
                      : "(max-width: 639px) 80vw, (max-width: 768px) 60vw, 538px"
                  }
                />
              </figure>
            ))}
          </div>
        ) : post.images?.length ? (
          <div
            className={`grid items-start gap-4 ${post.images.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}
          >
            {post.images.map((image, index) => (
              <figure key={image.src} className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
                <CommunityPostGraphic
                  image={image}
                  priority={index === 0}
                  sizes="(max-width: 640px) 100vw, 30vw"
                />
              </figure>
            ))}
          </div>
        ) : post.youtubeId && post.image ? (
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <EpisodePlayer videoId={post.youtubeId} title={post.title} poster={post.image.src} alt={post.image.alt} />
          </div>
        ) : post.image ? (
          <div className="space-y-3">
            {post.heroImageLabel ? (
              <p className="inline-flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                <CalendarDays className="h-4 w-4" />
                {post.heroImageLabel}
              </p>
            ) : null}
            <figure className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
              <CommunityPostGraphic
                image={post.image}
                priority
                sizes="(max-width: 768px) 100vw, 896px"
              />
            </figure>
          </div>
        ) : null}

        {post.embedUrl ? (
          <div className="mx-auto w-full max-w-[540px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <iframe
              src={post.embedUrl}
              title={post.embedTitle}
              width="100%"
              height="720"
              allow="encrypted-media; clipboard-write"
              loading="lazy"
              className="w-full"
            />
          </div>
        ) : null}

        {!post.moments && <Card className="border-border/80 bg-background">
          <CardContent className="space-y-5 p-6 text-lg leading-relaxed text-slate-700 md:p-8">
            {post.body.map((paragraph) => (
              <CommunityPostParagraph key={paragraph}>
                {withIrReplaceableTitle(paragraph)}
              </CommunityPostParagraph>
            ))}
            {postLinks.map((item) => (
              <CommunityPostParagraph key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand underline underline-offset-4"
                >
                  {item.label}
                </a>
              </CommunityPostParagraph>
            ))}
          </CardContent>
        </Card>}

        {post.archives?.map((archive) => {
          const archiveLinks = getCommunityPostArchiveLinks(archive);
          const headingId = `archive-${archive.publishedAt}-title`;
          return (
            <section
              key={archive.publishedAt}
              id={`archive-${archive.publishedAt}`}
              aria-labelledby={headingId}
              className="space-y-5"
            >
              <header className="space-y-2">
                <p className="inline-flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(archive.publishedAt)} archive
                </p>
                <h2 id={headingId} className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                  {withIrReplaceableTitle(archive.title)}
                </h2>
              </header>
              {archive.image ? (
                <figure className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
                  <CommunityPostGraphic
                    image={archive.image}
                    sizes="(max-width: 768px) 100vw, 896px"
                  />
                </figure>
              ) : null}
              <Card className="border-border/80 bg-background">
                <CardContent className="space-y-5 p-6 text-lg leading-relaxed text-slate-700 md:p-8">
                  {archive.body.map((paragraph) => (
                    <CommunityPostParagraph key={paragraph}>
                      {withIrReplaceableTitle(paragraph)}
                    </CommunityPostParagraph>
                  ))}
                  {archiveLinks.map((item) => (
                    <CommunityPostParagraph key={item.href}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-brand underline underline-offset-4"
                      >
                        {item.label}
                      </a>
                    </CommunityPostParagraph>
                  ))}
                </CardContent>
              </Card>
            </section>
          );
        })}

        <div className="flex flex-wrap gap-3">
          {matchingEvent?.registrationUrl ? (
            <Button asChild>
              <a href={matchingEvent.registrationUrl} target="_blank" rel="noopener noreferrer">
                View current event details at PTI
              </a>
            </Button>
          ) : (
            <Button asChild>
              <Link href={CONTACT_PATH}>Talk to Dr. Njo</Link>
            </Button>
          )}
          <Button asChild variant="outline"><Link href="/michael-njo-dds">About Dr. Njo</Link></Button>
        </div>
      </article>
    </Container>
  );
}
