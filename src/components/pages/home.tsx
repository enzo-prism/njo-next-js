import { EventRelatedLinks } from "@/components/events/event-related-links";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  MapPin,
  Rocket,
  Scale,
  ShieldCheck,
  Star,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import dinnerStrategyGroup from "@/assets/media/dinner-strategy-group.jpg";
import handbookCover from "@/assets/media/handbook-cover.jpg";
import officeStrategyGroup from "@/assets/media/office-strategy-group.jpg";
import {
  getLatestFiveStarTestimonial,
  testimonialPages,
} from "@/data/testimonials";
import { TestimonialListCard } from "@/components/testimonials/testimonial-card";
import { LatestReviewCard } from "@/components/testimonials/latest-review-card";
import {
  HeroSlideshow,
  type HeroSlide,
} from "@/components/media/hero-slideshow";
import { BookingButton } from "@/components/booking-button";
import { BestSellerHeroBadge } from "@/components/best-seller-badge";
import { BookLaunchFeature } from "@/components/book-launch-feature";
import { DsoPricingCallout } from "@/components/dso-pricing-callout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import {
  faqItems,
  bookReviews,
  services,
  resources,
} from "@/seo/structured-data";
import {
  dugoniCollaborationImage,
  gprResidencyPresentationImage,
} from "@/data/media";
import { EventOccurrenceDetails } from "@/components/events/event-occurrence-details";
import { PreviousEventsList } from "@/components/events/previous-events";
import { getPreviousEventPrograms, getUpcomingEventPrograms } from "@/data/events";
import { buildResourceArticlePath, resourceArticles } from "@/data/resource-articles";
import { buildCommunityPostPath, getCommunityPostBySlug } from "@/data/community-posts";
import { CONTACT_PATH } from "@/config/site";
import {
  AvatarLaurel,
  ClosingBandLights,
  HeroWreath,
  SeasonGreeting,
  StatsOrnaments,
} from "@/components/seasonal/seasonal-home";

const heroSlides: HeroSlide[] = [
  {
    id: "office-strategy",
    src: officeStrategyGroup,
    alt: "Candid office photo with an AI startup founder and board of directors, including Nader Nadershahi, former Dean of the University of the Pacific School of Dentistry",
    eyebrow: "Leadership in the room",
    objectPosition: "center center",
    objectFit: "contain",
  },
  {
    id: "residency-teaching",
    src: gprResidencyPresentationImage.src,
    alt: gprResidencyPresentationImage.alt,
    eyebrow: "Teaching the next generation",
    objectPosition: "center center",
    objectFit: "contain",
  },
  {
    id: "handbook-author",
    src: handbookCover,
    alt: "Cover of Dental Practice Transitions Handbook by Michael A. Njo, DDS.",
    eyebrow: "Published author",
    objectPosition: "center center",
    objectFit: "contain",
  },
  {
    id: "university-collaboration",
    src: dugoniCollaborationImage.src,
    alt: dugoniCollaborationImage.alt,
    eyebrow: "University collaboration",
    objectPosition: "center top",
    objectFit: "contain",
  },
  {
    id: "peer-dinner",
    src: dinnerStrategyGroup,
    alt: "Dr. Michael Njo with peers at an evening strategy dinner.",
    eyebrow: "Peer dinner conversations",
    objectPosition: "center center",
    objectFit: "contain",
  },
  {
    id: "leadership-retreat",
    src: "https://res.cloudinary.com/dhqpqfw6w/image/upload/v1767707725/Leadership-retreat_peohe1.webp",
    alt: "Leadership retreat with Dr. Njo and peers.",
    eyebrow: "Leadership retreat",
    objectPosition: "center center",
    objectFit: "contain",
  },
];

const stats = [
  { value: "20+", label: "Years advising practice owners" },
  { value: `${testimonialPages.length}`, label: "Client stories shared" },
  { value: "4", label: "Firms & institutes founded" },
  { value: "Author", label: "Dental Practice Transitions Handbook" },
];

const serviceIcons = [Rocket, TrendingUp, Scale, ShieldCheck];

const processSteps = [
  {
    step: "01",
    title: "Discovery call",
    body: "A short, no-pressure conversation to understand your goals, timeline, and where your practice is today.",
  },
  {
    step: "02",
    title: "Assessment & valuation",
    body: "A clear-eyed read on what your practice is worth, your realistic options, and the dynamics of your local market.",
  },
  {
    step: "03",
    title: "Strategy & plan",
    body: "A tailored road map for launch, growth, partnership, or transition — sequenced around your priorities.",
  },
  {
    step: "04",
    title: "Execution & support",
    body: "Hands-on guidance through the deal, the people side, and everything that happens after the signature.",
  },
];

export default function Home({
  referenceDate = new Date(),
}: {
  referenceDate?: Date;
}) {
  const latestReview = getLatestFiveStarTestimonial();
  // Skip the hero's latest review so the same quote does not appear twice.
  const featuredTestimonials = testimonialPages
    .filter((testimonial) => testimonial.slug !== latestReview?.slug)
    .slice(0, 3);
  const book = resources.find((resource) => resource.type === "Book");
  const bookLaunchArticle = resourceArticles.find(
    (article) => article.bookLaunch,
  );
  const networkArticle = resourceArticles.find((article) => article.networkResource);
  const shortReview =
    bookReviews.find((review) => review.body.length < 220) ?? bookReviews[0];
  const upcomingEventPrograms = getUpcomingEventPrograms(referenceDate);
  const previousEventPrograms = getPreviousEventPrograms(referenceDate);
  // The greeting stays in News after Christmas Day in Pacific time.
  const greeting = referenceDate >= new Date("2026-12-25T00:00:00-08:00") &&
    referenceDate < new Date("2026-12-26T00:00:00-08:00")
    ? getCommunityPostBySlug("merry-christmas-2026")
    : undefined;

  return (
    <>
      {/* Hero */}
      <Section spacing="none" className="pt-10 pb-14 sm:pt-14 sm:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0 space-y-7">
            <SeasonGreeting />
            <div className="flex items-center gap-3">
              <span className="relative h-12 w-12 shrink-0">
                <span className="relative block h-12 w-12 overflow-hidden rounded-full border border-border shadow-sm">
                  <Image
                    src="/dr-njo-headshot-2026.webp"
                    alt="Michael Njo, DDS — professional headshot"
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                    priority
                  />
                </span>
                {/* December seasonal layer: laurel ring (hidden out of season). */}
                <AvatarLaurel />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                <span className="whitespace-nowrap">Michael Njo, DDS ·</span>{" "}
                <span className="whitespace-nowrap">Dental Strategies</span>
              </p>
            </div>

            <h1 className="text-balance font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Launch, grow, value, and transition your dental practice with
              confidence.
            </h1>

            <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              For more than two decades, Dr. Michael Njo has guided dentists and
              healthcare owners through the highest-stakes decisions of practice
              ownership — from first acquisition to final sale.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <BookingButton size="lg" />
              <Button asChild variant="outline" size="lg">
                <Link href={CONTACT_PATH}>Talk to Dr. Njo</Link>
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Author of the{" "}
              <Link href="/books" className="font-medium text-foreground underline underline-offset-4">
                Dental Practice Transitions Handbook
              </Link>{" "}
              · University of the Pacific Dugoni faculty · Founder, Practice
              Transitions Institute
            </p>

            {latestReview ? (
              <LatestReviewCard testimonial={latestReview} />
            ) : null}
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-border/70 shadow-2xl shadow-ink/10">
              <HeroSlideshow slides={heroSlides} />
            </div>
            <HeroWreath />
          </div>
        </div>
      </Section>

      {/* Stats band */}
      <Section tone="ink" spacing="compact" aria-label="Practice highlights" className="relative">
        <StatsOrnaments />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-2">
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block font-serif text-4xl font-semibold text-amber-300 sm:text-5xl">
                  {stat.value}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-white/70">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {greeting?.image && (
        <Section spacing="compact" width="narrow" aria-labelledby="christmas-title" className="!pb-0">
          <Link href={buildCommunityPostPath(greeting.slug)} className="group flex flex-col items-center gap-6 rounded-2xl border border-brand/20 bg-surface p-5 sm:flex-row sm:p-7">
            <Image src={greeting.image.src} alt={greeting.image.alt} width={greeting.image.width} height={greeting.image.height} sizes="(min-width: 640px) 192px, 80vw" className="h-auto w-full max-w-72 rounded-xl sm:w-48" />
            <div className="space-y-3">
              <h2 id="christmas-title" className="text-2xl font-semibold sm:text-3xl">{greeting.title}</h2>
              <p className="leading-relaxed text-muted-foreground">{greeting.description}</p>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand underline-offset-4 group-hover:underline">
                Read Dr. Njo’s Christmas message <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </Section>
      )}

      {networkArticle ? (
        <Section spacing="compact" aria-labelledby="network-resources-title">
          <div className="flex flex-col gap-6 rounded-2xl border border-brand/20 bg-surface p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Recommended reading</p>
              <h2 id="network-resources-title" className="text-2xl font-semibold sm:text-3xl">From Dr. Njo’s Network</h2>
              <p className="text-base leading-relaxed text-muted-foreground">Books and ideas from trusted colleagues to help you grow in dentistry.</p>
              <Link href={buildResourceArticlePath(networkArticle.slug)} className="inline-flex items-center gap-2 text-sm font-semibold text-brand underline-offset-4 hover:underline">
                Start with {networkArticle.title}<ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <Button asChild variant="outline" className="shrink-0 self-start lg:self-auto">
              <Link href="/resources#from-dr-njos-network">Explore the resources<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </Button>
          </div>
        </Section>
      ) : null}

      {/* New book launch */}
      {bookLaunchArticle ? (
        <Section>
          <BookLaunchFeature article={bookLaunchArticle} priority />
        </Section>
      ) : null}

      {/* Services */}
      <Section tone="surface">
        <SectionHeading
          eyebrow="What we do"
          title="How Dr. Njo helps practice owners"
          description="Bespoke advisory across the full arc of practice ownership — combining clinical experience with sharp business strategy."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {services.map((service, index) => {
            const Icon = serviceIcons[index] ?? Rocket;
            return (
              <div
                key={service.name}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-serif text-lg font-semibold text-foreground">
                  {service.name}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
                <p className="mt-auto pt-1 text-xs font-medium uppercase tracking-wide text-brand/80">
                  For {service.audience}
                </p>
                {service.href ? <a href={service.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand underline-offset-4 hover:underline">{service.linkLabel}<ArrowRight className="h-4 w-4" aria-hidden="true" /></a> : null}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Process */}
      <Section>
        <SectionHeading
          eyebrow="How it works"
          title="A clear path from first call to final signature"
          description="No jargon, no pressure — just a structured way to move from uncertainty to a confident decision."
        />
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((item) => (
            <li key={item.step} className="space-y-3">
              <span className="block font-serif text-4xl font-semibold text-brand/60">
                {item.step}
              </span>
              <h3 className="text-lg font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Testimonials preview */}
      <Section tone="surface">
        <SectionHeading
          eyebrow="Client outcomes"
          title="What dentists say about working with Dr. Njo"
          description={`Drawn from ${testimonialPages.length} client stories across dentistry and healthcare.`}
          action={
            <Button asChild variant="outline">
              <Link
                href="/testimonials"
                className="inline-flex items-center gap-2"
              >
                View all stories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {featuredTestimonials.map((testimonial) => (
            <TestimonialListCard
              key={testimonial.slug}
              testimonial={testimonial}
            />
          ))}
        </div>
      </Section>

      {/* Book feature */}
      {book ? (
        <Section>
          <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="mx-auto w-full max-w-xs">
              <Image
                src={handbookCover}
                alt="Cover of Dental Practice Transitions Handbook by Michael A. Njo, DDS."
                sizes="(max-width: 1024px) 60vw, 320px"
                className="h-auto w-full rounded-2xl border border-border shadow-2xl shadow-ink/10"
              />
            </div>
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                  <BookOpen className="h-3.5 w-3.5" />
                  Published author
                </div>
                <BestSellerHeroBadge />
              </div>
              <h2 className="text-balance font-serif text-3xl font-semibold text-foreground">
                {book.name}
              </h2>
              <div className="flex items-center gap-3">
                <span
                  className="flex items-center gap-0.5 text-amber-500"
                  role="img"
                  aria-label="Rated 5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <span className="text-sm text-muted-foreground">
                  Rated 5.0 by readers on Amazon
                </span>
              </div>
              <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
                {book.description}
              </p>
              <blockquote className="border-l-2 border-amber-400 pl-4 font-serif text-[15px] italic leading-relaxed text-foreground/80">
                “{shortReview.body}”
                <span className="mt-1 block text-sm not-italic text-muted-foreground">
                  — {shortReview.author}
                </span>
              </blockquote>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild>
                  <a
                    href={book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    View on Amazon
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/books">Explore the handbook and editions</Link>
                </Button>
              </div>
            </div>
          </div>
        </Section>
      ) : null}

      {/* Education & mentorship */}
      <Section tone="surface" aria-labelledby="education-title">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="overflow-hidden rounded-3xl border border-border/70 shadow-xl shadow-ink/5">
            <Image
              src={gprResidencyPresentationImage.src}
              alt={gprResidencyPresentationImage.alt}
              sizes={gprResidencyPresentationImage.sizes}
              width={gprResidencyPresentationImage.width}
              height={gprResidencyPresentationImage.height}
              className="h-auto w-full object-contain"
            />
          </div>
          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              Education & mentorship
            </p>
            <h2
              id="education-title"
              className="text-balance font-serif text-3xl font-semibold text-foreground"
            >
              Teaching the next generation of dental leaders
            </h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              Dr. Njo regularly presents to General Practice Residency programs,
              where residents hold copies of his book while discussing practice
              ownership, leadership, and transition planning.
            </p>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              That bridge between education and execution is central to his
              impact — helping dentists connect clinical training with long-term
              decisions about acquisitions, partnerships, valuations, and
              durable practices.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/michael-njo-dds">See full profile</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/books">Explore the handbook and editions</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* Upcoming events */}
      {upcomingEventPrograms.length > 0 ? (
        <Section id="upcoming-events">
          <SectionHeading
            eyebrow="Speaking & events"
            title="Upcoming educational events"
            description="Seminars and society presentations that keep transition strategy practical."
            action={
              <Button asChild variant="outline">
                <Link href="/michael-njo-dds?tab=news">View all events</Link>
              </Button>
            }
          />
          <div className="mt-10 flex flex-wrap gap-5">
            {upcomingEventPrograms.map((program) => (
              <div
                key={program.slug}
                className="flex min-w-[min(100%,280px)] flex-1 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{program.registrationStatus}</Badge>
                  {program.scheduleLabel ? (
                    <Badge variant="outline">{program.scheduleLabel}</Badge>
                  ) : null}
                </div>
                <h3 className="font-serif text-lg font-semibold text-foreground">
                  {program.title}
                </h3>
                <div className="space-y-1.5 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    Next: {program.nextDateLabel}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 shrink-0" />
                    {program.timeLabel}
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{program.nextOccurrence.location}</span>
                  </p>
                </div>
                <EventOccurrenceDetails
                  occurrence={program.nextOccurrence}
                  referenceDate={referenceDate}
                />
                {program.nextOccurrence.registrationPhoneDisplay &&
                program.nextOccurrence.registrationPhone ? (
                  <p className="text-sm text-muted-foreground">
                    Register by phone{" "}
                    <a
                      href={`tel:${program.nextOccurrence.registrationPhone}`}
                      className="font-medium text-brand hover:text-brand/70"
                    >
                      {program.nextOccurrence.registrationPhoneDisplay}
                    </a>
                  </p>
                ) : null}
                <EventRelatedLinks links={program.relatedLinks} />
                <a
                  href={program.registrationUrl || CONTACT_PATH}
                  target={program.registrationUrl ? "_blank" : undefined}
                  rel={
                    program.registrationUrl ? "noopener noreferrer" : undefined
                  }
                  className="mt-auto block w-fit pt-1 text-sm font-medium text-brand hover:text-brand/70"
                >
                  {program.registrationUrl
                    ? (program.registrationLabel ?? "View current details at PTI")
                    : "Contact Dr. Njo"}
                  <ArrowRight className="ml-1.5 inline h-4 w-4 align-[-0.2em]" />
                </a>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Previous events */}
      {previousEventPrograms.length > 0 ? (
        <Section tone="surface" id="previous-events">
          <SectionHeading
            eyebrow="Previous events"
            title="Previous events"
            description="Completed seminar dates and programs from Dr. Njo's current speaking series."
          />
          <PreviousEventsList programs={previousEventPrograms} />
        </Section>
      ) : null}

      {/* FAQ */}
      <Section tone="surface">
        <SectionHeading
          eyebrow="Questions"
          title="Frequently asked questions"
          action={
            <Button asChild variant="ghost">
              <Link
                href="/resources"
                className="inline-flex items-center gap-2"
              >
                View resources
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        />
        <div className="mt-8 rounded-2xl border border-border/70 bg-card px-2 shadow-sm sm:px-4">
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((faq, index) => (
              <AccordionItem
                key={`${faq.question}-${index}`}
                value={`faq-${index}`}
              >
                <AccordionTrigger className="text-left text-base">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      {/* DSO pricing */}
      <Section spacing="compact">
        <DsoPricingCallout />
      </Section>

      {/* Final CTA */}
      <Section tone="brand" className="relative overflow-hidden">
        <ClosingBandLights />
        <div className="relative mx-auto max-w-2xl space-y-6 text-center">
          <h2 className="text-balance font-serif text-3xl font-semibold text-white sm:text-4xl">
            Ready to talk through your next move?
          </h2>
          <p className="text-pretty text-white/75">
            Whether you&apos;re years from a transition or weighing an offer
            today, a short call is the simplest place to start.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BookingButton variant="secondary" size="lg" />
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href={CONTACT_PATH}>Contact Dr. Njo</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
