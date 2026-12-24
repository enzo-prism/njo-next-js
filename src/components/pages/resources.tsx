import { BestSellerBadge } from "@/components/best-seller-badge";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookingButton } from "@/components/booking-button";
import { BookLaunchFeature } from "@/components/book-launch-feature";
import { NetworkResourceFeature } from "@/components/network-resource-feature";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildResourceArticlePath,
  formatArticleDate,
  resourceArticles,
} from "@/data/resource-articles";
import {
  resourceBookFeatureImage,
  resourceBookInsetImage,
  secondEditionAnnouncementImage,
} from "@/data/media";
import { resources, bookReviews } from "@/seo/structured-data";
import { CONTACT_PATH } from "@/config/site";
import { Container } from "@/components/layout/container";

export default function ResourcesPage() {
  const book = resources.find((resource) => resource.type === "Book");
  const institute = resources.find(
    (resource) => resource.type === "EducationalOrganization",
  );
  const bookLaunchArticle = resourceArticles.find(
    (article) => article.bookLaunch,
  );
  const guidanceArticles = resourceArticles.filter(
    (article) => !article.bookLaunch && !article.networkResource && article.slug !== "second-book",
  );
  const networkArticles = resourceArticles.filter((article) => article.networkResource);
  const secondBookArticle = resourceArticles.find(
    (article) => article.slug === "second-book",
  );

  return (
    <Container className="space-y-8 py-10 sm:py-14">
      <section className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Resources
        </p>
        <h1 className="text-4xl font-semibold">
          Education &amp; growth resources
        </h1>
        <p className="mx-auto max-w-3xl text-sm text-muted-foreground">
          Books, ideas, and practical guidance to help dental professionals
          grow their careers, strengthen their practices, and plan what comes next.
        </p>
      </section>

      <section id="from-dr-njos-network" aria-labelledby="network-heading" className="scroll-mt-28 space-y-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Selected by Dr. Njo</p>
          <h2 id="network-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">From Dr. Njo’s Network</h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Good ideas are worth sharing. Explore resources from colleagues Dr. Njo
            knows and recommends, with his perspective on why they matter for a career in dentistry.
          </p>
        </div>
        <div className="space-y-6">
          {networkArticles.map((article) => <NetworkResourceFeature key={article.slug} article={article} />)}
        </div>
      </section>

      {secondBookArticle ? (
        <Card className="overflow-hidden">
          <div className="grid gap-0 md:grid-cols-[0.8fr_1.2fr]">
            <div className="bg-slate-100/70 p-4">
              <figure className="relative overflow-hidden rounded-[1.5rem] border border-border bg-background shadow-sm">
                <BestSellerBadge />
                <Image
                  src={secondEditionAnnouncementImage.src}
                  alt={secondEditionAnnouncementImage.alt}
                  width={secondEditionAnnouncementImage.width}
                  height={secondEditionAnnouncementImage.height}
                  sizes={secondEditionAnnouncementImage.sizes}
                  className="h-auto w-full object-contain"
                  priority
                />
              </figure>
            </div>
            <div className="space-y-5 p-6 md:self-center">
              <CardHeader className="space-y-3 p-0">
                <Badge variant="secondary" className="w-fit uppercase tracking-wide">
                  Out now · Reached #1 Best Seller in Dentistry
                </Badge>
                <CardTitle className="text-2xl">{secondBookArticle.title}</CardTitle>
                <CardDescription className="max-w-2xl text-sm leading-relaxed">
                  {secondBookArticle.excerpt}
                </CardDescription>
              </CardHeader>
              <Button asChild variant="outline">
                <Link href={buildResourceArticlePath(secondBookArticle.slug)}>
                  About the Second Edition
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {bookLaunchArticle ? (
        <BookLaunchFeature article={bookLaunchArticle} priority />
      ) : null}

      <section className="grid gap-8">
        {book && (
          <Card className="overflow-hidden">
            <div className="grid gap-0 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div className="space-y-4 bg-slate-100/70 p-4">
                <figure className="overflow-hidden rounded-[1.5rem] border border-border bg-background shadow-sm">
                  <Image
                    src={resourceBookFeatureImage.src}
                    alt={resourceBookFeatureImage.alt}
                    width={resourceBookFeatureImage.width}
                    height={resourceBookFeatureImage.height}
                    sizes={resourceBookFeatureImage.sizes}
                    className="h-auto w-full object-contain"
                    priority
                  />
                </figure>
                <figure className="overflow-hidden rounded-[1.5rem] border border-border bg-slate-50 shadow-sm">
                  <div className="relative aspect-[4/3]">
                    <Image
                      src={resourceBookInsetImage.src}
                      alt={resourceBookInsetImage.alt}
                      fill
                      sizes={resourceBookInsetImage.sizes}
                      className="object-contain p-3"
                      style={{
                        objectPosition: resourceBookInsetImage.objectPosition,
                      }}
                    />
                  </div>
                </figure>
              </div>

              <div className="space-y-5 p-6 md:self-center">
                <CardHeader className="space-y-3 p-0">
                  <CardTitle className="text-2xl">{book.name}</CardTitle>
                  <CardDescription className="max-w-lg text-sm leading-relaxed">
                    {book.description}
                  </CardDescription>
                </CardHeader>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  A practical reference for dentists and healthcare owners
                  navigating acquisitions, sales, partnerships, and transition
                  timing across different market conditions.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    className="inline-flex w-full justify-center sm:w-auto"
                  >
                    <a href={book.url} target="_blank" rel="noopener noreferrer">
                      View on Amazon
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                  {secondBookArticle ? (
                    <Button
                      asChild
                      variant="outline"
                      className="inline-flex w-full justify-center sm:w-auto"
                    >
                      <Link href={buildResourceArticlePath(secondBookArticle.slug)}>
                        Second edition (out now)
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </Card>
        )}

        {institute && (
          <Card className="overflow-hidden border-brand/20 bg-gradient-to-br from-slate-950 to-slate-800 text-white">
            <CardHeader className="space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                  For dental practice transactions
                </p>
                <CardTitle className="mt-2 text-2xl text-white">
                  {institute.name}
                </CardTitle>
              </div>
              <CardDescription className="max-w-lg text-sm leading-relaxed text-white/75">
                PTI is Dr. Njo&apos;s dedicated firm for dentists making an
                ownership or transaction decision. Use the institute when you
                need a team to guide the process, not only educational material.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <ul className="grid gap-3 text-sm text-white/85 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  "Sell a dental practice",
                  "Buy and evaluate a practice",
                  "Review a DSO offer",
                  "Value a practice",
                  "Plan an associate buy-in",
                  "Structure a partnership",
                ].map((service) => (
                  <li key={service} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                      aria-hidden="true"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant="secondary"
                className="inline-flex w-full justify-center sm:w-auto"
              >
                <a
                  href="https://practicetransitionsinstitute.com/services"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore PTI Transition Services
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">Articles &amp; guidance</h2>
            <p className="max-w-3xl text-sm text-muted-foreground">
              Practical reads for dentists weighing ownership, transitions, and
              long-term strategy.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {guidanceArticles.map((article) => (
            <Card key={article.slug} className="overflow-hidden">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <Badge
                    variant="secondary"
                    className="uppercase tracking-wide"
                  >
                    Article
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatArticleDate(article.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3.5 w-3.5" />
                    {article.readTimeMinutes} min read
                  </span>
                </div>
                <CardTitle className="text-2xl leading-snug">
                  <Link
                    href={buildResourceArticlePath(article.slug)}
                    className="transition-colors hover:text-primary"
                  >
                    {article.title}
                  </Link>
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed max-w-lg">
                  {article.excerpt}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  asChild
                  variant="outline"
                  className="inline-flex w-full justify-center sm:w-auto"
                >
                  <Link href={buildResourceArticlePath(article.slug)}>
                    Read article
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-2xl font-semibold">Reader reviews</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/testimonials">Explore testimonials</Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {bookReviews.map((review) => (
            <Card key={`${review.author}-${review.datePublished}`}>
              <CardHeader className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  {formatArticleDate(review.datePublished)}
                </p>
                <CardTitle className="text-lg">{review.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{review.author}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{review.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <BookingButton />
        <Button asChild variant="outline">
          <Link href={CONTACT_PATH}>Contact Dr. Njo</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/michael-njo-dds">Back to profile</Link>
        </Button>
      </div>
    </Container>
  );
}
