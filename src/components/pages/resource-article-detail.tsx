import { TransitionVideo } from "@/components/transition-video";
import { ArrowRight, BookOpen, CalendarDays, Clock3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookingButton } from "@/components/booking-button";
import { BookLaunchFeature } from "@/components/book-launch-feature";
import { NetworkResourceFeature } from "@/components/network-resource-feature";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CONTACT_PATH } from "@/config/site";
import { type ResourceArticle, formatArticleDate } from "@/data/resource-articles";
import { Container } from "@/components/layout/container";

type ResourceArticleDetailPageProps = {
  article: ResourceArticle;
};

function isExternalLink(href: string) {
  return /^https?:\/\//.test(href);
}

export default function ResourceArticleDetailPage({ article }: ResourceArticleDetailPageProps) {
  const publishedLabel = formatArticleDate(article.publishedAt);

  if (article.networkResource) {
    return (
      <Container className="space-y-7 py-10 sm:py-14">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="/resources#from-dr-njos-network">Resources</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>{article.title}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">From Dr. Njo’s Network</p>
        <NetworkResourceFeature article={article} detail />
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            More perspectives for your next chapter: explore Dr. Njo’s books and
            guidance on dental careers, ownership, and practice transitions.
          </p>
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/resources">Explore all resources<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="space-y-8 py-10 sm:py-14">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/resources">Resources</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{article.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {article.bookLaunch ? (
        <BookLaunchFeature article={article} detail priority />
      ) : (
        <Card className="overflow-hidden border-border/80 bg-background">
          <CardHeader className="space-y-6">
            <div className="space-y-3">
              <Badge variant="secondary" className="w-fit uppercase tracking-wide">
                {article.category}
              </Badge>
              <h1 className="max-w-4xl text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                {article.title}
              </h1>
              <CardDescription className="max-w-3xl text-base leading-relaxed">
                {article.description}
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Published {publishedLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {article.readTimeMinutes} min read
              </span>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {article.keyTakeaways.map((takeaway) => (
                <div
                  key={takeaway}
                  className="rounded-xl border border-border/80 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                >
                  {takeaway}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {article.bookLaunch ? (
        <Card className="border-amber-200/70 bg-amber-50/50">
          <CardContent className="p-6">
            <div className="grid gap-3 md:grid-cols-3">
              {article.keyTakeaways.map((takeaway) => (
                <div
                  key={takeaway}
                  className="rounded-xl border border-amber-200/70 bg-background px-4 py-3 text-sm leading-relaxed text-slate-700"
                >
                  {takeaway}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          {article.slug === "are-you-ready-to-buy-your-first-dental-practice" && (
            <TransitionVideo audience="buyer" />
          )}
          {article.slug === "building-a-practice-that-gives-you-options" && (
            <TransitionVideo audience="seller" />
          )}
          {article.heroImage ? (
            <Card className="overflow-hidden border-border/80 bg-slate-50">
              <CardContent className="p-4 sm:p-6">
                <figure className="mx-auto max-w-md">
                  <Image
                    src={article.heroImage.src}
                    alt={article.heroImage.alt}
                    width={article.heroImage.width}
                    height={article.heroImage.height}
                    sizes="(max-width: 768px) 100vw, 448px"
                    className="h-auto w-full rounded-2xl object-contain"
                    priority
                  />
                </figure>
              </CardContent>
            </Card>
          ) : null}
          <Card className="border-border/80 bg-background">
            <CardContent className="p-6 md:p-8">
              <article className="prose prose-slate max-w-none prose-headings:font-semibold prose-headings:text-slate-900 prose-p:text-slate-700 prose-li:text-slate-700 prose-strong:text-slate-900 prose-a:text-primary hover:prose-a:text-primary/80">
                {article.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                {article.sections.map((section) => (
                  <section key={section.id} id={section.id} className="scroll-mt-28">
                    <h2>{section.title}</h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={`${section.id}-${paragraph}`}>{paragraph}</p>
                    ))}
                    {section.bullets ? (
                      <ul>
                        {section.bullets.map((bullet) => (
                          <li key={`${section.id}-${bullet}`}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}

                {article.closing.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </article>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-background">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Frequently asked questions</CardTitle>
              <CardDescription>
                Short answers to common questions dentists ask when weighing ownership and transition decisions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {article.faq.map((item) => (
                  <AccordionItem key={item.question} value={item.question}>
                    <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-slate-700">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-brand/20 bg-surface">
            <CardHeader className="space-y-3">
              <CardTitle className="text-2xl">Want a clearer answer for your own situation?</CardTitle>
              <CardDescription className="max-w-2xl text-base leading-relaxed">
                A strong next move starts with honest fit, not guesswork. If you want help sorting through
                readiness, timing, opportunity quality, and long-term alignment, the next step is a direct
                conversation.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <BookingButton />
              <Button asChild variant="outline">
                <Link href={CONTACT_PATH}>
                  Contact Dr. Njo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" className="h-auto w-full whitespace-normal py-2.5 text-center leading-snug sm:w-auto">
                <Link href="/testimonials">See how other dentists navigated change</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="border-border/80 bg-background">
            <CardHeader className="space-y-2">
              <CardTitle className="text-xl">On this page</CardTitle>
              <CardDescription>Jump to the section you need.</CardDescription>
            </CardHeader>
            <CardContent>
              <nav aria-label="Article sections">
                <ul className="space-y-2 text-sm">
                  {article.sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-background">
            <CardHeader className="space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-900">
                <BookOpen className="h-4 w-4 text-primary" />
                Keep exploring
              </div>
              <CardDescription>
                Related pages that support the same ownership and transition journey.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {article.relatedLinks.map((link) => (
                <div key={link.href} className="space-y-1">
                  {isExternalLink(link.href) ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block py-1 font-medium text-slate-900 transition-colors hover:text-primary"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="inline-block py-1 font-medium text-slate-900 transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  )}
                  <p className="text-sm leading-relaxed text-muted-foreground">{link.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
