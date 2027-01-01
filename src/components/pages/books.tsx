import { AuthorityResources } from "@/components/authority-resources";
import { ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import handbookCover from "@/assets/media/handbook-cover.jpg";
import { BookingButton } from "@/components/booking-button";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CONTACT_PATH } from "@/config/site";
import { BestSellerBadge, BestSellerHeroBadge } from "@/components/best-seller-badge";
import { bookTrailer, secondEditionTrailer } from "@/data/book-trailer";
import { FIRST_EDITION, SECOND_EDITION } from "@/data/books";
import { secondEditionAnnouncementImage } from "@/data/media";
import { buildResourceArticlePath } from "@/data/resource-articles";

const FIRST_EDITION_AMAZON_URL = FIRST_EDITION.amazonUrl;
const EXIT_BLUEPRINT_AMAZON_URL = "https://www.amazon.com/dp/B0H8WL3F6H";
const UNLOCKED_PRACTICE_AMAZON_URL = "https://www.amazon.com/dp/B0HMM29ZMX";

// Second Edition listings (live since the Nov 2026 launch).
// Do not substitute the first-edition Amazon URL above.
const SECOND_EDITION_KINDLE_URL = SECOND_EDITION.kindleUrl;
const SECOND_EDITION_PAPERBACK_URL = SECOND_EDITION.paperbackUrl;

const secondEditionFacts = [
  { label: "Format", value: "Paperback and Kindle" },
  {
    label: "Published",
    value: `Paperback ${SECOND_EDITION.paperbackDatePublishedDisplay} · Kindle ${SECOND_EDITION.datePublishedDisplay}`,
  },
  {
    label: "Length",
    value: `${SECOND_EDITION.paperbackPages} pages paperback · ${SECOND_EDITION.pages} pages Kindle`,
  },
  { label: "Foreword", value: SECOND_EDITION.forewordBy },
  { label: "Editor", value: SECOND_EDITION.editor },
];

const secondEditionHighlights = [
  "A new foreword by Dr. Glenn Vo, founder of Nifty Thrifty Dentists and Editor-in-Chief of Dental Lifestyles Magazine.",
  "New advisor material from featured advisors who work alongside dentists on the financial, legal, and operational side of a transition.",
  "New appendices with practical checklists and reference material for the current market.",
  "A larger 6 x 9 format, substantially expanded and rewritten.",
];

export default function BooksPage() {
  return (
    <>
      {/* Author intro */}
      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Books"
          title="Dental Practice Transitions Handbook & Books by Dr. Njo"
          description="Dr. Michael A. Njo, DDS is the author of the Dental Practice Transitions Handbook, the guide dentists use to plan, buy, sell, and structure practice transitions, now in an expanded Second Edition that reached #1 Best Seller in Dentistry on Amazon. He is also a contributing author to The Dental Exit Blueprint. His writing turns more than two decades of advising practice owners into clear, practical guidance for every stage of practice ownership."
          action={<BestSellerHeroBadge />}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/michael-njo-dds">About Dr. Njo</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/resources">Browse all resources</Link>
          </Button>
        </div>
      </Section>

      {/* Second Edition feature */}
      <Section spacing="compact">
        <section
          aria-labelledby="second-edition-title"
          className="relative isolate overflow-hidden rounded-3xl border border-amber-300/35 bg-ink text-white shadow-2xl shadow-ink/15"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_40%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_55%)]"
          />
          <div className="grid min-w-0 items-center gap-0 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="min-w-0 p-5 sm:p-7 lg:p-9">
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black/30 shadow-2xl shadow-black/30">
                <BestSellerBadge />
                <Image
                  src={secondEditionAnnouncementImage.src}
                  alt={secondEditionAnnouncementImage.alt}
                  width={secondEditionAnnouncementImage.width}
                  height={secondEditionAnnouncementImage.height}
                  sizes="(max-width: 1024px) calc(100vw - 4rem), 480px"
                  className="h-auto w-full"
                  priority
                />
              </div>
            </div>

            <div className="min-w-0 space-y-5 px-6 pb-8 sm:px-10 sm:pb-10 lg:px-8 lg:py-12 lg:pr-12">
              <div className="inline-flex max-w-full items-center gap-2 whitespace-normal rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-xs font-semibold uppercase leading-snug tracking-[0.16em] text-amber-200">
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Second Edition · {SECOND_EDITION.bestsellerPill}
              </div>

              <div className="space-y-3">
                <h2
                  id="second-edition-title"
                  className="text-balance font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl"
                >
                  Dental Practice Transitions Handbook, Second Edition
                </h2>
                <p className="max-w-xl text-pretty font-serif text-xl leading-snug text-amber-100/90">
                  A Blueprint for Buying and Selling Healthcare Practices in Different Economic
                  Climates
                </p>
              </div>

              <p className="max-w-xl text-pretty leading-relaxed text-white/75">
                The expanded Second Edition keeps the same title and subtitle while substantially
                growing the content dentists already rely on to plan transitions with confidence.
                Published on Kindle on {SECOND_EDITION.datePublishedDisplay}, it reached{" "}
                <Link
                  href={SECOND_EDITION.bestsellerPostPath}
                  className="font-semibold text-amber-100 underline underline-offset-4 hover:text-white"
                >
                  {SECOND_EDITION.bestsellerMilestone}
                </Link>{" "}
                shortly after launch.
              </p>

              <dl className="grid max-w-xl grid-cols-2 gap-x-6 gap-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm sm:grid-cols-3">
                {secondEditionFacts.map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200/80">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-white/85">{fact.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="max-w-xl space-y-2 text-sm leading-relaxed text-white/75">
                {secondEditionHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <p className="max-w-xl text-pretty leading-relaxed text-white/75">
                The Kindle edition is available now on Amazon for {SECOND_EDITION.kindlePrice}.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                    asChild
                    className="h-auto w-full whitespace-normal bg-amber-300 py-2.5 text-center leading-snug text-ink hover:bg-amber-200 sm:w-auto"
                  >
                    <a href={SECOND_EDITION_KINDLE_URL} target="_blank" rel="noopener noreferrer">
                      Get the Second Edition on Kindle
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </Button>
                <Button
                  asChild
                  className="h-auto w-full whitespace-normal bg-amber-300 py-2.5 text-center leading-snug text-ink hover:bg-amber-200 sm:w-auto"
                >
                  <a href={SECOND_EDITION_PAPERBACK_URL} target="_blank" rel="noopener noreferrer">
                    Get the Second Edition paperback
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto w-full whitespace-normal border-white/25 bg-white/5 py-2.5 text-center leading-snug text-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  <Link href={buildResourceArticlePath("second-book")}>
                    Read more about the Second Edition
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <figure
            id="book-trailer"
            className="scroll-mt-28 min-w-0 space-y-3 px-5 pb-5 sm:px-7 sm:pb-7 lg:px-9 lg:pb-9"
          >
            <figcaption className="space-y-2">
              <h3 className="font-serif text-xl font-semibold text-white sm:text-2xl">
                {bookTrailer.heading}
              </h3>
              <p className="max-w-3xl text-pretty text-sm leading-relaxed text-white/75">
                {bookTrailer.caption}
              </p>
            </figcaption>
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl shadow-black/30">
              <video
                controls
                playsInline
                preload="metadata"
                poster={bookTrailer.posterPath}
                title={bookTrailer.name}
                aria-label={bookTrailer.name}
                className="h-full w-full bg-black"
              >
                <source src={bookTrailer.playbackPath} type="video/mp4" />
                <track
                  kind="captions"
                  srcLang="en"
                  label="English"
                  src={bookTrailer.captionsPath}
                  default
                />
                Your browser does not support embedded video.
              </video>
            </div>
          </figure>

          <figure
            id="second-edition-trailer"
            className="scroll-mt-28 min-w-0 space-y-3 px-5 pb-5 sm:px-7 sm:pb-7 lg:px-9 lg:pb-9"
          >
            <figcaption className="space-y-2">
              <h3 className="font-serif text-xl font-semibold text-white sm:text-2xl">
                {secondEditionTrailer.heading}
              </h3>
              <p className="max-w-3xl text-pretty text-sm leading-relaxed text-white/75">
                {secondEditionTrailer.caption}
              </p>
            </figcaption>
            <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl shadow-black/30">
              <video
                controls
                playsInline
                preload="metadata"
                poster={secondEditionTrailer.posterPath}
                title={secondEditionTrailer.name}
                aria-label={secondEditionTrailer.name}
                className="h-full w-full bg-black"
              >
                <source src={secondEditionTrailer.playbackPath} type="video/mp4" />
                Your browser does not support embedded video.
              </video>
            </div>
          </figure>
        </section>
      </Section>

      {/* First edition */}
      <Section tone="surface">
        <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            <Image
              src={handbookCover}
              alt="Cover of Dental Practice Transitions Handbook by Michael A. Njo, DDS."
              className="h-auto w-full"
              sizes="(max-width: 1024px) calc(100vw - 4rem), 384px"
            />
          </div>
          <div className="space-y-5">
            <div className="space-y-3">
              <Badge variant="outline">First Edition</Badge>
              <h2 className="text-balance font-serif text-3xl font-semibold leading-tight text-foreground">
                Dental Practice Transitions Handbook
              </h2>
              <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
                The original edition of Dr. Njo&apos;s handbook: a published framework for
                high-stakes ownership decisions, guiding dentists through buying, selling, and
                structuring practice transitions with careful planning and educated
                decision-making at every stage of a career.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild>
                <a href={FIRST_EDITION_AMAZON_URL} target="_blank" rel="noopener noreferrer">
                  View the first edition on Amazon
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* Contributing and recommended titles */}
      <Section>
        <SectionHeading
          eyebrow="More books"
          title="Contributing and recommended titles"
          description="Dr. Njo also contributes to multi-author guides for practice owners and recommends selected books from his professional network."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-20 shrink-0 overflow-hidden rounded-lg border border-border/70">
                <Image
                  src="/dental-exit-blueprint-cover.jpg"
                  alt="Cover of The Dental Exit Blueprint: The 13 EBITDA Levers That Drive Maximum Value"
                  width={1289}
                  height={881}
                  className="h-auto w-full"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <Badge>Contributing Author</Badge>
                <h3 className="font-serif text-lg font-semibold text-foreground">
                  The Dental Exit Blueprint
                </h3>
                <p className="text-sm text-muted-foreground">
                  The 13 EBITDA Levers That Drive Maximum Value
                </p>
              </div>
            </div>
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
              A 29-author guide led by Elijah Desmond, released July 15, 2026. Dr. Njo wrote two
              chapters: &ldquo;Know Your Exit Options&rdquo; and &ldquo;Plan What Comes
              Next.&rdquo;
            </p>
            <div className="mt-auto flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
              <Button asChild size="sm">
                <a href={EXIT_BLUEPRINT_AMAZON_URL} target="_blank" rel="noopener noreferrer">
                  Buy on Amazon
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={buildResourceArticlePath("dental-exit-blueprint")}>
                  About the book
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <div className="space-y-1">
              <Badge variant="outline">Recommended by Dr. Njo</Badge>
              <h3 className="font-serif text-lg font-semibold text-foreground">
                The Unlocked Practice
              </h3>
              <p className="text-sm text-muted-foreground">
                By Monica Cappelli, Anthony Jurjevic, and Duane Tinker
              </p>
            </div>
            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
              A recommendation from Dr. Njo&apos;s network on protecting a dental practice:
              HIPAA compliance, cybersecurity, data breaches, and embezzlement prevention for
              practice owners.
            </p>
            <div className="mt-auto flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
              <Button asChild size="sm">
                <a href={UNLOCKED_PRACTICE_AMAZON_URL} target="_blank" rel="noopener noreferrer">
                  View on Amazon
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={buildResourceArticlePath("the-unlocked-practice")}>
                  Read Dr. Njo&apos;s recommendation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-8 space-y-3">
          <h3 className="text-xl font-semibold">An endorsement for Dr. Len Tau</h3>
          <blockquote className="max-w-3xl border-l-2 border-current pl-4">
            “Dr. Len Tau provides a practical roadmap for turning satisfied patients into raving
            advocates, creating sustainable growth and a stronger, more valuable practice.”
            <footer className="mt-2 text-sm">Michael A. Njo, DDS</footer>
          </blockquote>
          <details className="max-w-3xl">
            <summary className="cursor-pointer font-semibold underline underline-offset-4">
              Build a Sale-Ready Practice Decades Before You Sell
            </summary>
            <div className="mt-4 space-y-4">
              <p className="text-sm">By Michael A. Njo, DDS. Prepared for Dr. Len Tau’s book project.</p>
              <p>Every practice owner should build a sale-ready practice, even when a sale is decades away. Not because you are planning to leave, but because the qualities that make a practice sellable are the same ones that make it good to own right now: documented systems, healthy margins, a team that performs without the owner in the room, and a reputation strong enough that patients keep arriving on their own. The dentist who waits until the year they want out discovers that value cannot be manufactured in twelve months. It has to be built into the practice all along.</p>
              <p>Dental school prepared me exceptionally well to care for patients and taught me almost nothing about leading a team, managing a business, understanding value, or planning a transition. I learned those the hard way, through ownership. A cervical disc injury eventually forced me out of clinical practice, and what felt like an ending turned into the work I do now. I have taught at UCSF and the University of the Pacific, Arthur A. Dugoni School of Dentistry, and I wrote The Dental Practice Transitions Handbook for the dentists nobody hands a blueprint to.</p>
              <p>At Dental Strategies I work with owners who want a more profitable practice and a better quality of life without compromising patient care. The work spans acquisitions and sales, valuation, associateships, partnerships and buy-ins, succession planning, startups and expansions, and leadership development. I also coach dentists growing their comprehensive, implant, and full-arch cases by strengthening the patient experience, sharpening case presentation, and building systems that make growth repeatable rather than lucky. Through the Practice Transitions Institute, I teach every stage of the journey, from first associateship to the day the practice changes hands.</p>
              <p>Reputation is part of what a buyer is paying for. Reviews, visibility, and a patient base that arrives without the owner’s name attached to every relationship all show up in valuation, whether or not anyone names them in the offer. Whether you are building, buying, expanding, or preparing to sell, the decisions you make today set what your practice is worth tomorrow. Start the conversation at MichaelNjoDDS.com.</p>
            </div>
          </details>
        </div>
        <div className="mt-8 space-y-3">
          <h3 className="text-xl font-semibold">Selected writing by Dr. Njo</h3>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <Link href="/blog/mouthpiece-life-cycles-article" className="underline underline-offset-4">The Life Cycles of a Dentist: Are You Preparing for What Comes Next?</Link>
              {" "}— Dr. Njo’s article in the Fall 2026 issue of <i>Mouthpiece</i> from The Peninsula Dental Society.
            </li>
            <li>
              <a className="underline underline-offset-4" href="https://pub.marq.com/45c508b4-9a64-4c06-bf91-e566626a23df/document.pdf#page=28">Goals</a>
              {" "}— Dr. Njo on setting personal and professional goals in the Winter 2025 issue of <i>The Mouthpiece</i>, pages 28–29 (PDF).
            </li>
            <li><a className="underline underline-offset-4" href="https://practicetransitionsinstitute.com/blog/creating-culture-todays-dental-offices">Creating Culture in Today’s Dental Offices</a> — written for <i>The Mouthpiece</i> of the San Mateo County Dental Society.</li>
            <li><a className="underline underline-offset-4" href="https://practicetransitionsinstitute.com/blog/so-much-to-be-thankful-for">So Much to Be Thankful For</a> — on giving back to the dental profession.</li>
            <li><a className="underline underline-offset-4" href="https://practicetransitionsinstitute.com/blog/why-every-dentist-is-an-ip-company">Why Every Dentist Is an IP Company</a> — on passing practice knowledge to the next owner.</li>
          </ul>
          <h3 className="pt-4 text-xl font-semibold">Press & Reviews</h3>
          <ul className="list-disc space-y-2 pl-5">
            <li><Link href="/blog/howard-farran-dentaltown-review" className="underline underline-offset-4">Howard Farran Dentaltown Review</Link> — Dr. Howard Farran’s Dentaltown review of the Second Edition.</li>
          </ul>
          <h3 className="pt-4 text-xl font-semibold">Book coverage and features</h3>
          <ul className="list-disc space-y-2 pl-5">
            <li><Link href="/blog/handbook-70-percent-of-collections" className="underline underline-offset-4">Why Dr. Njo challenges the 70% of collections rule</Link> — coverage of the second edition and the November 23 press release.</li>
            <li><Link href="/blog/dental-lifestyles-magazine-beyond-brokerage" className="underline underline-offset-4">Beyond Brokerage</Link> — Dr. Glenn Vo’s profile of Dr. Njo in <i>Dental Lifestyles</i>.</li>
            <li><a href="https://read.amazon.com/sample/B0HRL1C1LZ" className="underline underline-offset-4">Open the second-edition Kindle sample</a> — Dr. Glenn Vo wrote the foreword to this edition.</li>
          </ul>
          <h3 className="pt-4 text-xl font-semibold">Podcast and video interviews</h3>
          <ul className="list-disc space-y-2 pl-5">
            <li><a href="https://www.youtube.com/watch?v=Jes6h2F3yhc" className="underline underline-offset-4">Prism Podcast, episode 5</a> — Dr. Njo in conversation with Enzo Sison.</li>
            <li><Link href="/navigating-dental-insurance-podcast" className="underline underline-offset-4">The Right Way to Go Out of Network</Link> — with Ben Tuinei and BoomCloud’s Jordon Comstock.</li>
            <li><Link href="/dr-michael-njo-interview" className="underline underline-offset-4">Dr. Farokh Jiveh interviews Dr. Njo</Link> — on moving from clinical dentistry into consulting.</li>
            <li><a href="https://www.youtube.com/watch?v=35AYmBafq7A" className="underline underline-offset-4">Could your dental practice run without you?</a> — watch Dr. Njo’s full <i>Inside the Business</i> interview with Nancy Coy.</li>
          </ul>
        </div>
      </Section>

      {/* Final CTA */}
      <Section tone="brand">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <h2 className="text-balance font-serif text-3xl font-semibold text-white sm:text-4xl">
            Questions about the books or a transition of your own?
          </h2>
          <p className="text-pretty text-white/75">
            The handbook is the starting point. A short call is the simplest way to talk through
            what it means for your practice.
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
    <AuthorityResources />
    </>
  );
}
