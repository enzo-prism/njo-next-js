export type TestimonialSource = "alignable" | "google";

export type TestimonialFeature = {
  /** Role or credential line shown with the featured recommendation. */
  role: string;
  /** Short paragraphs that frame the featured recommendation. */
  summary: string[];
  /** Documented highlights drawn from the featured recommendation. */
  highlights: string[];
  /** Public path to the full recommendation document. */
  letterUrl: string;
  /** Link label for the full recommendation document. */
  letterLabel: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  /** Written recommendations may have no star rating. */
  stars: number | null;
  publishedAt?: string;
  /** Date the review was received when its exact publication date is unavailable. */
  receivedAt?: string;
  organization?: string;
  source?: TestimonialSource;
  /** Optional long-form feature rendered on the testimonial detail page. */
  feature?: TestimonialFeature;
};

export type TestimonialPortrait = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type TestimonialPage = Testimonial & {
  slug: string;
  excerpt: string;
  photo?: TestimonialPortrait;
};

/**
 * The 16 named stories on the public testimonials hub that may receive the
 * locked face+quote treatment. Do not attach portraits outside this set.
 */
export const NJO_TESTIMONIAL_INDEX_SLUGS = [
  "ankit-sidana",
  "blaine-leeds",
  "brian-valle",
  "chris-p",
  "diana-fat-dds",
  "dr-lee-boese",
  "g-allen-herrera-dds",
  "gregory-baird",
  "j-c",
  "john-yun",
  "jon-sierk",
  "justus-williams",
  "lawrence-wong",
  "madison-brown-dds",
  "scott-smith",
  "tony-choi",
] as const;

/**
 * Confirmed real portraits only. If a face cannot be honestly matched, omit
 * the slug so the card stays quote-only. No initials or placeholder faces.
 */
export const CONFIRMED_TESTIMONIAL_PORTRAITS: Partial<
  Record<(typeof NJO_TESTIMONIAL_INDEX_SLUGS)[number], TestimonialPortrait>
> = {
  "diana-fat-dds": {
    src: "/media/testimonials/diana-fat-dds.webp",
    alt: "Diana Fat, DDS",
    width: 320,
    height: 320,
  },
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

const buildExcerpt = (quote: string, maxLength = 200) => {
  const cleaned = quote.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  // Prefer ending on a finished sentence; otherwise cut at the last whole word, and drop punctuation that would sit before "…".
  const clipped = cleaned.slice(0, maxLength);
  const sentenceEnd = Math.max(
    ...[". ", "! ", "? "].map((mark) => clipped.lastIndexOf(mark)),
  );
  const endsOnTitle = /\b(?:Drs?|Mrs?|Ms|St|vs)$/.test(clipped.slice(0, sentenceEnd));
  if (sentenceEnd >= maxLength * 0.7 && !endsOnTitle) return clipped.slice(0, sentenceEnd + 1);
  const lastSpace = clipped.lastIndexOf(" ");
  const words = lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped.slice(0, maxLength - 1);
  return `${words.replace(/[\s.,;:!?–—-]+$/u, "")}…`;
};

const isNjoIndexSlug = (
  slug: string,
): slug is (typeof NJO_TESTIMONIAL_INDEX_SLUGS)[number] =>
  (NJO_TESTIMONIAL_INDEX_SLUGS as readonly string[]).includes(slug);

const portraitForSlug = (slug: string): TestimonialPortrait | undefined =>
  isNjoIndexSlug(slug) ? CONFIRMED_TESTIMONIAL_PORTRAITS[slug] : undefined;

const parsePublishedAt = (value?: string) => {
  if (!value) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
};

const sortByNewest = (
  a: Testimonial & { _index: number },
  b: Testimonial & { _index: number },
) => {
  const aDate = parsePublishedAt(a.publishedAt || a.receivedAt);
  const bDate = parsePublishedAt(b.publishedAt || b.receivedAt);
  // Equal missing dates must fall back to source order, not Infinity - Infinity (NaN).
  if (aDate !== bDate) return bDate - aDate;
  return a._index - b._index;
};

export const testimonials: Testimonial[] = [
  {
    quote: "Good morning Michael,\n\nI wanted to sincerely thank you for introducing me to Diana. Working with her and the team has meant so much to me, and I will always be grateful that you made that connection possible.\n\nDuring my time at the clinic, we accomplished so many meaningful things together for the practice and our patients. I’m proud and happy to have been part of that. The wonderful team and warm, supportive atmosphere made coming to work a real pleasure.\n\nAs you know, my main goal now is to earn my dental license. After carefully considering everything, I feel that UNC offers the most secure path toward that goal and is the right choice for me and my family at this stage.\n\nThank you for your help, guidance, and encouragement along the way. I truly appreciate everything you have done for me, and I will never forget it.\n\nWe will definitely stay in touch!\n\nWarmly,\nRoman",
    author: "Roman S.",
    stars: null,
    receivedAt: "2026-12-15",
  },
  {
    quote: "Michael NJO is one of the highest-level business consultants I’ve had the pleasure of working with. When it comes to buying, selling, and growing practices, very few people match his expertise. As a national broker myself, I can confidently say his integrity, abundance mindset, and commitment to creating win-win outcomes set him apart. He has my highest recommendation.",
    author: "Elijah Desmond",
    organization: "CEO, Dental Pitch Advisory & Brokerage",
    stars: null,
    receivedAt: "2026-11-02",
  },
  {
    quote: "I've had the privilege of knowing and working alongside Dr. Michael Njo for more than a decade. During that time, we've collaborated on countless dental practice acquisitions, commercial real estate purchases, startups, expansions, and practice transitions. Having worked with hundreds of healthcare professionals throughout my career, I can confidently say that Dr. Michael Njo is one of the most experienced and trusted advisors in our industry.\n\nAs a healthcare lender, I've learned that financing is only one piece of a successful transaction. The most challenging part is often coordinating the many moving pieces —buyers, sellers, attorneys, CPAs, lenders, contractors, designers, escrow, and title companies—all while navigating the unexpected issues that inevitably arise. That's where experience truly separates the best from the rest.\n\nWith more than two decades of guiding dentists through the most important milestones of practice ownership—from their first acquisition to the eventual sale of a thriving practice—Dr. Michael Njo has developed an exceptional ability to anticipate challenges before they become problems. He brings a calm, organized, and strategic approach to every transaction, keeping everyone aligned and focused on the end goal. When deals become complicated, Dr. Michael Njo doesn't create chaos—he creates solutions.\n\nFrom my perspective as a healthcare lender, that level of leadership makes an enormous difference. Well-managed transactions close more efficiently, communication is clearer, clients are better informed, and everyone involved—from the buyer and seller to the lending and legal teams—has a smoother, more enjoyable experience. Those outcomes don't happen by accident; they're the result of experience, preparation, and a genuine commitment to doing what's right for the client.\n\nWhat I respect most about Dr. Michael Njo is that he never loses sight of the people behind the transaction. He understands that buying, building, expanding, or selling a practice is one of the most significant financial and personal decisions a dentist will ever make. He approaches every client relationship with integrity, professionalism, and a long-term mindset, serving as a trusted advisor rather than simply helping complete a deal.\n\nI'm proud to have worked alongside Dr. Michael Njo for so many years and have complete confidence recommending him to any dentist looking for a knowledgeable advocate and experienced guide. If Dr. Michael Njo is part of your team, you're not just gaining an advisor—you're gaining a trusted professional who understands the entire journey of practice ownership and is committed to helping you achieve the best possible outcome.",
    author: "Jason Schneller",
    organization: "Senior Vice President, Healthcare Lending, Provide",
    stars: null,
    receivedAt: "2026-11-02",
  },
  {
    quote: "When it comes to practice transitions, Michael Njo is one of the best in the business. As founder of Practice Transitions Institute and author of the Dental Practice Transitions Handbook, he brings decades of hands on experience to every deal, but what sets him apart is the heart behind the expertise. Michael shows up ready to play, treats every transition like it's the only one that matters, and genuinely cares about getting the outcome right for both sides of the table. If you're a dentist facing a transition, buying, selling, or somewhere in between, you want Michael in your corner.",
    author: "Tim McNeely",
    organization: "Senior Vice President, Wealth Advisor",
    stars: null,
    receivedAt: "2026-11-02",
  },
  // PTI Google reviews. Dates are notification receipts, not publication dates.
  {
    quote:
      "I would like to sincerely thank Michael of Dental Strategies for his exceptional service and professionalism throughout the sale of my dental practice. After owning and operating my practice for many years, making the decision to sell was a significant milestone in my career. Michael made the entire process as smooth and stress-free as possible. His extensive knowledge of the dental industry, attention to detail, and excellent communication gave me confidence every step of the way. He was always available to answer questions, provide guidance, and ensure that my best interests were represented.\nI am extremely grateful for Michael's dedication, honesty, and commitment to making the sale of my practice a success. He truly understands the importance of finding the right buyer and making the transition a positive experience for everyone involved. I would highly recommend Michael and Dental Strategies to any dentist considering selling their practice. His professionalism, integrity, and genuine care for his clients are second to none. Thank you, Michael, for helping me successfully close this chapter of my career and move forward into the next.\n— Dr. Kevin G",
    author: "Kevin Gremillion",
    stars: 5,
    source: "google",
    receivedAt: "2026-11-22",
  },
  {
    quote:
      "Working with Michael Njo on the purchase of my new office was an excellent experience from start to finish. He referred me to the right people at every step and guided me through the entire process. His experience and knowledge were extremely valuable to me, and he was professional and courteous the whole way through. I couldn't have asked for a better guide in acquiring my practice. Thank you, Michael!\n— Dr. Guillermo Arreguin, Arreguin Dental Corporation, Dino Smiles Children's Dentistry, Atwater, CA",
    author: "Guillermo Arreguin",
    stars: 5,
    source: "google",
    receivedAt: "2026-11-17",
  },
  {
    quote:
      "I had a pre-selected buyer and thought selling my practice would be a simple transaction.  I thought the most difficult part of selling a dental practice was finding the perfect buyer.  After 5 months of trying to sell my practice on my own, I was frustrated and decided perhaps I would benefit working with a broker.\nI had not taken into account the disdvantages of not working with a broker. We had no relationships with lenders. I was basically an absentee owner so the practice numbers needed to be presented showing the true value of the business.\nAfter a few calls I was referred to Dr. Michael Njo, and things finally began to come together.\nMichael brought the right advisors together, developed a clear transition plan, and kept the process moving. With his guidance and follow-through, we completed the sale just a few months later.\nThank you, Michael, for your thoroughness, responsiveness, and expertise. Having you coordinate the process made all the difference. I would highly recommend you to any dentist preparing to transition their practice.\n—Dr. Gloria Clarke",
    author: "Gloria Clarke",
    stars: 5,
    source: "google",
    receivedAt: "2026-11-08",
  },
  {
    quote:
      "I have worked with Michael Njo since 2012, when I was a young dentist just out of dental school and starting my first practice. Over the past 14 years, Michael has been alongside me through virtually every major stage of my professional and business journey.\n\nDuring that time, I have purchased a practice from a retiring dentist in El Segundo, built a new office from the ground up, sold my original practice, acquired another dental practice, and successfully merged that practice into our current operation. Through every acquisition, transition, expansion, and difficult decision, Michael has been an integral part of the process.\n\nWhat I value most about Michael is that his guidance has never been limited to simply helping me grow revenue. We have experienced consistent year-over-year growth, but more importantly, he helped me build a better business.\n\nEarly in my career, I was the type of business owner whose practice depended heavily on my personal involvement. If I wasn't there driving things forward, the business suffered. Michael helped me transition from that model into an organization with the systems, leadership, and structure to function successfully with or without me. That transformation has given me something even more valuable than financial growth: time and freedom. I now have the ability to pursue other interests both within and outside of dentistry without sacrificing the success of my practice.\n\nMichael has been a trusted advisor for nearly my entire professional career. He has been involved in many of the biggest decisions I have made in dentistry, and his strategic advice, perspective, and guidance have helped shape the business owner I am today.\n\nWhen I look back at where I started in 2012 and where my practice and career are today, I can confidently say that Michael has played an important role in that success. I am incredibly grateful for our relationship and would highly recommend him to any dentist who is serious not only about growing a successful practice, but about building a business that ultimately gives them greater freedom and opportunity.",
    author: "Eric Kaleka",
    stars: 5,
    source: "google",
    receivedAt: "2026-09-03",
  },
  {
    quote:
      "Working with Michael Njo on the sale of my dental practice was one of the best decisions I made during my transition into retirement. I had tried working with a few brokers without success. Then I was referred to Michael Njo who founded Dental Strategies. He receives client’s only by direct referral. Which to me was impressive. Selling a practice you have spent years building is about much more than numbers. It is about finding the right person to care for your patients, support your team, and carry forward the reputation and legacy of the practice. Michael understood that from the very beginning.\nMichael introduced me to Dr. Madison Brown, a former dental student he had mentored and someone he knew both personally and professionally. His knowledge of Madison’s character, clinical abilities, and goals gave me confidence that she was the right person to become the next owner of my practice.\nThroughout the transition, Michael served as a trusted advisor and intermediary. He helped us navigate the many business, financial, and personal considerations involved in a practice sale while keeping the process moving forward. His experience, honesty, and ability to communicate with everyone involved were invaluable.\nMost importantly, Michael cared about creating a successful outcome for both Madison and me. He was not simply trying to complete a transaction; he was helping one dentist conclude an important chapter while helping another begin hers.\nI am grateful for Michael’s guidance and friendship, and I would highly recommend him to any dentist considering the sale or transition of a dental practice.\nDr. Bill Crafton, DDS",
    author: "Dr. Bill Crafton (via Mikki Zbikowski)",
    stars: 5,
    source: "google",
    receivedAt: "2026-08-10",
  },
  {
    quote:
      "Michael helped us with our practice acquisition. He is well connected in both SoCal and NorCal, and his recommendations for representation were valuable. He was reassuring throughout the process and we appreciate his support.",
    author: "Tiffany Nguyenfa",
    stars: 5,
    source: "google",
    receivedAt: "2026-07-03",
  },
  {
    quote:
      "Selling a dental practice is a daunting and highly emotional endeavor.  Michael Njo kept the entire process smooth, organized and on track.  He was always quick to answer my questions and provided excellent solutions.  He has a high level of expertise and is very professional.  I can’t thank Michael Njo enough for the outstanding job he did appraising and selling my practice.",
    author: "Stephen",
    stars: 5,
    source: "google",
    receivedAt: "2026-07-01",
  },
  {
    quote:
      "I am recent grad of the Dugoni School of Denistry class of 2025.\u00a0 My time in dental school was fantastic but it was made all the better by my experience with the Dugoni Business Club and Dr. Michael Njo. I joined the club my first year having had no experience in the business world and no real knowledge of what it takes to run and manage a dental practice. The first event I went to was immediately informative and I knew this was a club that had a lot to offer and that Michael’s mentorship would be an invaluable asset to me in the future. Through Michael’s guidance and events he facilitated I was able to gained the connections to obtain a job upon graduation. It also provided me with the opportunity to purchase a practice, and the knowledge to know that practice was not right for me. With his help I am currently in talks to gain partnership in my current associateship with opportunities for ownership in other practices in the future. Michael has been a great mentor, friend and advisor to me since the day that I \u00a0met him and I would strongly recommend any dentist to seek his help if they are looking to acquire a practice or need a consultant.",
    author: "Aidan Flynn",
    stars: 5,
    source: "google",
    receivedAt: "2026-07-01",
  },
  {
    quote:
      "Dr. Njo has been a steady presence throughout my time at Dugoni School of Dentistry, serving as the advisor to our Business Club for the past two years. Coming from a family with no dentists, I had no idea what the business side of this profession looked like and his advice and guidance were instrumental to my growth and to the club's success. He never missed a single meeting, which says a lot about how committed he was.\nBeyond his role as club advisor, Dr. Njo became a real mentor to me. He gave me an honest look at how the business of dentistry works, saving me from having to learn a lot of it the hard way. By the time I graduated in June 2026, I'd come to see him as more than just an experienced practice transition advisor, he's a genuinely caring, generous person who invests in the people he works with.\nI'm grateful for everything he's taught me, and I know any dentist would be lucky to have him as a mentor or advisor.",
    author: "Andrew Lim",
    stars: 5,
    source: "google",
    receivedAt: "2026-06-30",
  },
  {
    quote: `Michael Njo is truly a miracle worker!

His dedication, connections, and incredible tenacity are what set him apart. He knows how to get things done, overcome obstacles, and guide his clients across the finish line, no matter how challenging the journey becomes.

Throughout the entire process of selling my dental practice, Michael demonstrated extraordinary patience, wisdom, professionalism, and knowledge. He was always there to offer guidance, reassurance, and support, practically holding my hand every step of the way.

What makes Michael truly special is that he genuinely cares about his clients and never gives up on them. His experience, determination, and ability to make things happen are simply remarkable.

If you are looking for someone who will go above and beyond to get you to the finish line, Michael Njo is the person you want by your side. I cannot recommend him highly enough!`,
    author: "Valentina Holina",
    stars: 5,
    source: "google",
    // Google Business Profile notification date; Google gives no exact publication date.
    receivedAt: "2026-10-19",
  },
  {
    quote: `Michael is professional, knowledgeable and responsive but most importantly he listened to what told him I was looking for in this transition from a practice owner to an associate. He was able to find an opportunity for me that is a great fit. The whole process was smooth and stress was kept to a minimum. Highly recommend.`,
    author: "Tanya Harris",
    stars: 5,
    source: "google",
    // Supplied in Michael's September 27 email; Google's relative edited date
    // does not establish an exact publication date.
    receivedAt: "2026-09-27",
  },
  {
    quote: `I decided to bring Michael on board because, from the very beginning, he gave me a sense of confidence, reassurance, and genuine support as I prepared for one of the biggest transitions of my career becoming a dental practice owner. Although you were initially recommended by the previous practice owner, someone whose judgment I deeply respect, it was through our personal interactions that I developed my own trust and appreciation for your character and expertise. What stood out most was your willingness to listen, offer guidance, and make yourself available even before we established a formal working relationship. Every conversation left me feeling that I had someone in my corner who genuinely wanted to see me succeed. I quickly realized that, for you, business is about more than numbers; it is about relationships, trust, and building a strong foundation for lasting success. My journey has taught me the importance of surrounding myself with people who believe in my vision, and I am grateful that our paths crossed. I look forward to learning from you, growing together, and building something meaningful as an owner. Here's to a successful future and a lasting relationship built on trust, respect, and shared success!`,
    author: "John Senat",
    stars: 5,
    receivedAt: "2026-10-31",
  },
  {
    quote: `I've had the privilege of knowing Michael for the past five years. We first met in dental school when he was mentoring our business club, and since then he's been there through every major milestone.

He helped me land my first associate position, where I learned so much about the business side of dentistry, and more recently he helped guide me through becoming a practice owner. Throughout it all, he's been a trusted mentor, advisor, and friend.

What I appreciate most about Michael is his honesty and integrity. He's straightforward, tells you what you need to hear, and always backs his advice with actionable recommendations. His experience, insight, and ability to identify opportunities for growth and efficiency have been incredibly valuable.

I'm grateful for the impact he's had on both my professional journey and personal growth. I highly recommend him to any dentist looking for a practice acquisition or consultant for their office!`,
    author: "Madison Brown, DDS",
    stars: 5,
    publishedAt: "2026-06-16",
  },
  {
    quote: `I was recommended to attend one of Dr. Michael Njo's transition courses through his educational company, Practice Transitions Institute. Although I am still more than five years away from selling my practice, I felt it would be wise to begin learning about what the future may hold. A close colleague of mine, who had successfully sold his practice, strongly encouraged me to attend the course.

Wow — I learned an incredible amount.

Dr. Njo packed a tremendous amount of valuable information into the program. The time flew by because he has a unique ability to make what could otherwise be very dry and technical material engaging, interesting, and highly practical.

During the course, I also learned that Dr. Njo owns a practice management company called Dental Strategies. I had never heard of it before, likely because his business is built almost entirely through direct referrals and reputation.

After attending the course, I decided I wanted to hire Dr. Njo as my practice management consultant, primarily to help prepare my practice for the next generation and position it for long-term success.

Ironically, the very Monday after returning to my office, I received a letter from Delta Dental informing me that my office had been selected for an audit. At that moment, I truly felt like my world was crashing down. The audit request contained a long list of items they wanted reviewed and prepared. As I began researching and evaluating my systems, I quickly realized there were several areas that needed correction and that there were things I had unknowingly been doing incorrectly. As the saying goes, "You don't know what you don't know."

When I spoke with Dr. Njo during our scheduled call that Monday, I shared the audit letter and my concerns about the areas Delta might challenge. With calm reassurance, professionalism, and experience, Dr. Njo immediately guided me through the implementation of the systems and processes we needed, while also educating me extensively on compliance protocols and best practices.

When the Delta auditor arrived, we were fully prepared. Together, we successfully presented and defended our office systems and processes, and we passed the audit with flying colors.

Based on the experiences and stories shared by many of my colleagues, I know this situation could have easily had a very different outcome had it not been for Dr. Njo's guidance and expertise.

Dr. Njo and I have now worked together for several years, and I am excited to eventually transition and sell my practice with his support and leadership.

Thank you, Dr. Njo, for always being there. Your guidance has been invaluable, and your calm, kind, and thoughtful approach in everything you do has made an enormous difference in both my practice and my professional life.`,
    author: "Chris P",
    stars: 5,
    publishedAt: "2026-06-02",
  },
  {
    quote: `I started with Michael in 2018 and have had an outstanding experience! He brings a wealth of knowledge and a truly professional, friendly approach to my dental practice. His advice is not only practical but also easy to implement, and I've seen improvements in patient satisfaction and office efficiency. Most recently, Michael and his team helped facilitate a chart sale that was fair to both seller and buyer (myself). He expertly guided us through the process and continues to monitor our progress, ensuring a smooth and successful transfer of patients. I highly recommend Michael to any dental team looking to level up their game!`,
    author: "G. Allen Herrera, DDS",
    stars: 5,
    publishedAt: "2025-11-12",
  },
  {
    quote: `PURPOSE..... Michael, your purpose in making Queensboro Oral Surgery an amazing and truly functioning workplace is definitely working. There have been many positive changes since you have arrived and as for me it has helped me immensely. After your first visit I was hesitant in believing that change can occur here but it has. So a huge thank you to you!!!`,
    author: "Team Member",
    stars: 5,
  },
  {
    quote: `Michael - many thanks for your magnanimous gifts of Pride Cabernet Sauvignon and your book on Dental Practice Transitions. I sincerely appreciate the passion, wisdom, and experience you offer our students as well as our personal friendship. Best of season's greetings to you and your family.`,
    author: "Craig S. Yarborough, DDS, MBA",
    stars: 5,
    organization: "University of the Pacific, Arthur A. Dugoni School of Dentistry",
    feature: {
      role: "Former executive associate dean, University of the Pacific, Arthur A. Dugoni School of Dentistry",
      summary: [
        "In a January 6, 2026 letter of recommendation, Dr. Craig S. Yarborough, former executive associate dean at the University of the Pacific, Arthur A. Dugoni School of Dentistry, documents the work Dr. Michael Njo contributed to the school and, in particular, the Dugoni Business Club.",
        "Dr. Njo began working with the club in 2019, when former dean Dr. Nader Nadershahi brought him in as a resource for a fledgling but energetic student organization. Dr. Yarborough writes that Dr. Njo immediately assessed the situation and implemented a strategic plan and the governance to sustain the club through the constant turnover of graduating members.",
        "\u201CIf you are looking for someone to engage your stakeholders, assess the organization's strengths and weaknesses, form a strategic plan and successfully implement it, Dr. Michael Njo is your man.\u201D",
      ],
      highlights: [
        "Rebuilt the Dugoni Business Club from 2019, growing membership sixfold",
        "Implemented bylaws, officer roles, a governing body run like a real board, a succession plan, standard operating procedures for events, and a calendar of events",
        "Founded the Dugoni Mixers at the Annual Alumni meeting, growing them from 25 attendees to 180 students, alumni, and business entities, now sponsored by the Alumni Association",
        "Instituted an Annual Symposium as a kickoff for the membership drive and vendor fundraising",
        "Helped build a $15,000 club surplus that reduced membership fees and funded a first-time $1,000 gift to the Arthur Dugoni Scholarship",
      ],
      letterUrl: "/media/craig-yarborough-letter-of-recommendation.pdf",
      letterLabel: "Read Dr. Yarborough's full letter of recommendation (PDF)",
    },
  },
  {
    quote: `Dr Michael has become not only a colleague, but a trusted friend who has helped navigate the challenging landscape of a multi state, multi-practice operation. His availability is his best ability. His efficient, calm leadership really made our transition smooth. Providing healthcare for patients becomes harder every day. Dr Michael makes it easier.`,
    author: "Blaine Leeds",
    stars: 5,
    publishedAt: "2025-11-11",
  },
  {
    quote: `Michael has made this such a smooth process for me. He knew my inexperience, but still guided and protected my decision making. I felt that everything was fairly and graciously handled. I am so grateful for his guidance. I am happy I was able to buy my first practice with Michael.`,
    author: "Justus Williams",
    stars: 5,
    publishedAt: "2025-10-12",
  },
  {
    quote: `Michael worked with me on a practice acquisition and I couldn't be more pleased. The help and advice given during the process made me feel secure in the purchase and decisions along the way of my practice. Someone as experienced as Michael in your corner is essential to navigating through the process. He's my coach, confidante, and provides honest, unfiltered advice.`,
    author: "Erica Haskett",
    stars: 5,
    publishedAt: "2025-09-12",
  },
  {
    quote: `Despite taking numerous courses on buying a dental practice, I still felt overwhelmed and unsure of where to begin. Working with Michael Njo and attending one of his seminars was a turning point. I gained valuable insights that I hadn't encountered elsewhere. Michael is not only incredibly knowledgeable but also genuinely cares about the success of those he works with. I also purchased his book, Dental Practice Transitions Handbook, which provided clear, practical guidance and further deepened my understanding of the transition process. Michael and his team at Dental Transitions bring both expertise and integrity to the table, and working with them has been a truly positive experience. I'm confident in the path ahead and look forward to continuing to work with Dental Transitions as I move into the next stage of my professional journey.`,
    author: "J. Anny Yoo",
    stars: 5,
  },
  {
    quote: `Mike and the other advisors made the webinar both insightful and practical. Great real-world strategies that gave me more clarity and confidence in planning my next steps.`,
    author: "Jai Cho",
    stars: 5,
  },
  {
    quote: `I am so glad that I attended Dr. Michael Njo's recent seminar. He went into meticulous detail about acquiring and selling a dental practice. I was fortunate to attend dental school with Dr. Njo, and I am so impressed with how he pivoted and became counsel for countless people in practice transitions. When it is my time to sell, I know I will be in good hands!`,
    author: "Kevin Barry",
    stars: 5,
    publishedAt: "2025-09-11",
  },
  {
    quote: `I recently sold my dental practice after 41 years. I was primarily concerned to find a dentist who matched my treatment planning philosophy and to take good care of my wonderful patients and staff. In the current environment of corporate dentistry, I knew that it would not be an easy task. Fortunately, a colleague gave me the name of Michael Njo and Dental Strategies. Because Michael is a dentist with general practice experience, he has a great understanding of the important aspects for a transfer of a practice, not only for the seller but also for the buyer. I am quite happy that I had Dr Njo to help me navigate my sale! He was very easy to work with. I am glad to report that together we found a great match for my staff and patients.`,
    author: "Gregory Baird",
    stars: 5,
    publishedAt: "2025-03-12",
  },
  {
    quote: `I attended Mike's practice transition seminar and read his book. He was a very knowledgeable and seasoned expert in this area. I decided to use his consultation service to handle my practice sale. He was able to match a buyer within 2 weeks and completed the transaction within 45 days. He was so amazingly efficient throughout the transition process. I highly recommend him to any dentist interested in selling or buying a dental practice. Thanks again, Mike, you are my Superman.`,
    author: "Tony Choi",
    stars: 5,
    publishedAt: "2025-03-11",
  },
  {
    quote: `I had the opportunity of attending a transition program by Dr. Michael Njo. I was impressed beyond belief with his knowledge, expertise, and caring manner when helping practice buyers and sellers. I am getting ready to transition out of practice and want my patients to be cared for in the same manner they have been for 30 years. As a dentist I knew that Michael's level of understanding and calming expertise would allow him to guide me through this experience without a doubt. I did not hesitate for one minute before committing to work with him on this very important life change. I look forward to his guidance and have shared with my peers that any transition they plan should involve Dr. Njo. Thank you!!`,
    author: "Linnea Westerberg",
    stars: 5,
    publishedAt: "2025-08-11",
  },
  {
    quote: `After 35 years of owning my private dental practice, deciding to sell was both a deeply personal and professional milestone. I was fortunate to work with Michael Njo at Practice Transitions Institute, whose expertise, integrity, and calm guidance made all the difference in this life changing process. Michael approached the transition with genuine care. As a fellow dentist himself he understood the emotional weight of passing on a practice built over decades - not just the business side, but the relationships with my patients, staff, as well as the legacy I wanted to preserve. His firsthand experience gave me confidence and I knew I was in good hands. Michael navigated every stage of the transition with professionalism and respect for my goals. He found the perfect buyer who shares my commitment to high quality dental care and will carry on the legacy I worked so hard to build. I know my patients and staff will be left in good hands. If you are considering selling your practice and want a team that truly understands the emotional and practical complexities of the process, I highly recommend Michael and the Practice Transitions Institute.`,
    author: "Brian Valle",
    stars: 5,
    publishedAt: "2025-08-12",
  },
  {
    quote: `I have known Dr. Michael Njo since 2016, and over the years he has played an important role in some of the biggest professional decisions of my career.

When Michael sold our practice in 2020, he delivered exactly what he said he would. His valuation proved accurate, the process was smooth, and his guidance gave us confidence every step of the way. In an environment where uncertainty can be overwhelming, Michael brought clarity, honesty, and calm leadership.

I've also watched him step in for colleagues during some of the most stressful moments of their careers. One close friend of mine needed to sell his practice quickly because of serious health concerns. Michael was able to find the right buyer and secure an excellent price in less than 90 days, allowing that doctor to step away with dignity and financial stability. That is the kind of impact that goes beyond business.

Michael has also helped me personally during a very contentious partnership situation. His advice steered me away from what could have been a long and damaging legal battle. By trusting his experience, I was ultimately able to walk away with every dollar owed to me under my contract. That kind of real-world guidance is invaluable and only comes from someone who truly understands both the business and the people involved.

What makes Michael unique is that he doesn't just act as a broker - he becomes a trusted advisor. He works with an excellent legal team that understands how to structure strong dental agreements. He is deeply connected with everyone from large DSOs to boutique private practices, and he brings trusted relationships in marketing, SEO, and malpractice insurance. Having that level of support through one person is incredibly rare.

Beyond his professional skill, Michael is someone I consider a friend and like family. He has a steady, calming presence that makes complex transitions feel manageable. People often say that herding dentists is like herding cats - if that's true, Michael is the shepherd who knows how to bring everyone together and guide them safely forward.

I recommend him without hesitation to any dentist facing a transition, partnership decision, or major career move. Few people combine experience, integrity, and genuine care for their clients the way Michael does.`,
    author: "Dr. Lee Boese",
    stars: 5,
    publishedAt: "2026-02-25",
  },
  {
    quote: `I would like to sincerely thank Dr. Njo for once again taking the time to come and share his knowledge with us. Having attended his previous session as well, I truly appreciate his continued support and commitment to mentoring us.

His detailed lessons on how to carefully read and analyze dental benefit contracts, understand critical clauses, evaluate reimbursement structures, and assess long-term financial implications have truly opened our horizons. Additionally, his guidance on buying a dental practice - what numbers to review, what contractual points to look over, and how to approach decision-making analytically rather than emotionally - has given me clarity and confidence for the years ahead.

Beyond his expertise, Dr. Njo is such a humble person, always approachable with an ever-smiling face. Despite his busy schedule, he generously gives us his time and attention. I feel truly thankful and blessed to not only learn from him professionally but also to know him as a person.`,
    author: "Ankit Sidana",
    stars: 5,
    publishedAt: "2026-02-16",
  },
  {
    quote: `Dr. Njo is an exceptional dental consultant and broker who brings unmatched expertise, integrity, and strategic insight to every engagement. His deep understanding of both clinical practice operations and the business side of dentistry makes him an invaluable resource for dentists at every stage of their careers.

As a consultant, Dr. Njo has a remarkable ability to evaluate a practice comprehensively - from production and profitability to systems, team performance, and growth opportunities. His recommendations are thoughtful, data-driven, and tailored to the specific goals of each client. He doesn't just identify opportunities; he provides clear, actionable strategies that lead to measurable results.

As a broker, Dr. Njo demonstrates professionalism and transparency throughout the entire transaction process. He skillfully guides buyers and sellers with confidence, ensuring smooth transitions while protecting their best interests. His attention to detail, market knowledge, and negotiation skills consistently lead to successful outcomes.

What truly sets Dr. Njo apart is his commitment to relationships. He builds trust, communicates clearly, and genuinely cares about the long-term success of the dentists and practices he serves. I highly recommend Dr. Njo to any dental professional seeking expert consulting guidance or a trusted partner in buying or selling a practice.`,
    author: "Kevin Valle",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `I have worked with Dr. Michael Njo for nearly twenty years serving as my pediatric dental practice consultant. Just as importantly, he has been a trusted mentor and close friend during this time. Michael sets himself apart as a consultant with the unique expertise he has in the field, his impeccable character, and the bold short- and long-term strategic vision he sees for his clients.

Michael has great experience in practice consulting because he has worked with dentists in many different stages of their careers from scratch starts to practice transitions. I think that any problem that I run into, Michael has seen it before and knows how to address it. In this way he can help identify what is not working and suggest improvements before small issues turn into big problems.

Michael has a vast network of contacts that is invaluable. He has referred me to professionals in the banking, personal financial, dental insurance, fee schedules, payment processing, and staffing industries, among others. Specifically, Michael has helped us adopt marketing strategies to attract new patients, help our practice stand out in a crowded market, and deliver an exceptional patient experience.

In my practice, Michael's skill with team building has been instrumental in attracting, onboarding, and maintaining talent in a challenging labor market. He created a bonus program to incentivize our team, and his advice has helped me handle staff challenges with confidence.

Michael operates with integrity in all he does, even parting ways with clients who do not share his ethical standards. His focus on doing what's right ultimately strengthens his business and the community he serves.

Over the years, he has guided me through lease negotiations, real estate purchases, loan restructuring, and the opening of a second practice - all while ensuring alignment between professional success and personal goals.

I began working with Michael after struggling through the Great Recession of 2008. With his support, my office production has multiplied many times over, and I've grown both as a professional and as a person. I'm deeply grateful for his mentorship and look forward to many more years of collaboration.`,
    author: "Jon Sierk",
    stars: 5,
    publishedAt: "2026-02-09",
  },
  {
    quote: `Michael and I have worked together for almost two years in pursuit of achieving my goal of practice ownership. He has coached, supported, encouraged, and guided me through the process from start to finish. He has made a breeze of what could have been the most stressful time in my career, and I have confidently taken one step after another knowing I was being coached by the best. I cannot recommend Michael and the Dental Strategies team more.`,
    author: "Christian Lopez Cornejo",
    stars: 5,
    publishedAt: "2025-06-12",
  },
  {
    quote: `Thank you Michael. We appreciated your experience, kindness, professionalism, patience, and help when we needed it.`,
    author: "Mike Miller",
    stars: 5,
    publishedAt: "2025-06-10",
  },
  {
    quote: `Practice sales are emotional and trying and yet also exciting. I was glad I had PRACTICE TRANSITION INSTITUTE and Michael Njo in my corner. Thank you Michael.`,
    author: "Scott Smith",
    stars: 4,
    publishedAt: "2025-12-12",
  },
  {
    quote: `I have worked with Michael on several deals now, and I can honestly say there aren't many people capable of doing what Michael does. I have even sent many dentist friends his way and they all say the same thing. He is efficient, incredibly responsive, very thoughtful about crafting win-win deals for both the buyer and seller. I honestly would never consider working with anyone else. I give him my highest recommendation possible!`,
    author: "Jack Ohanesian",
    stars: 5,
    publishedAt: "2025-06-11",
  },
  {
    quote: `After being diagnosed with serious health conditions that led to having to step away from dentistry Michael Ngo was able to negotiate and complete the transition of my practice smoothly. I am relieved that both my valued patients and staff have been taken care of and that I am able to focus on healing. I believe that anyone wanting to transition their practice will find themselves in competent hands that will make their journey as easy as possible. Thanks...`,
    author: "Alec Ferradas",
    stars: 5,
    publishedAt: "2025-04-12",
  },
  {
    quote: `I attended one of Michael Njo's seminars and was pleasantly surprised by the amount of information presented. As I am considering retiring in the next few years and selling my office, I had been feeling overwhelmed by all the details involved. However, the seminar and the book Dental Practice Transitions Handbook turned out to be a great starting point. Michael is perceptive of each dentist's needs and unique situation. I shared my timeline, and he adapted his approach accordingly. His organization has a team of professionals with the depth of expertise to handle every aspect of the transition. I look forward to working with Dental Transitions as I move into the next stage of my life.`,
    author: "Richard Dare",
    stars: 5,
    publishedAt: "2025-04-11",
  },
  {
    quote: `Favorite part about DBC is learning from Dr. Njo and working with the rest of the executive board.`,
    author: "Armaan Grewal",
    stars: 5,
  },
  {
    quote: `As we were in the midst of a complex process to sell our dental practice, we encountered challenges in securing an offer that reflected the true value of our well-established family practice. Despite garnering interest from several dentists, it proved to be a daunting task. Additionally, my need for orthopedic surgery necessitated the hiring of a dentist to fill in for a six-month period during my recovery. It was during this time that we were introduced to Dental Strategies by one of the bankers assisting us. Michael promptly met with us and initiated the process. Within just two months, we were introduced to a prospective buyer. Working with someone like Michael, who is not only a former dentist but also possesses expertise that surpasses that of a traditional real estate broker, proved to be advantageous for us. His knowledge in the field allowed us to navigate through the complexities of selling our dental practice with confidence. The assistance provided by attorney Mike Treppa, and Dental Strategies played a crucial role in successfully selling our dental practice. Their expertise and guidance not only facilitated the process but also ensured that we received an offer that truly reflected the value of our well-established family practice.`,
    author: "Kimberly Crum",
    stars: 5,
    publishedAt: "2025-03-09",
  },
  {
    quote: `In the world of dentistry, owning your own practice is often a dream that many dentists aspire to achieve. However, the road to becoming a practice owner is not always an easy one. It requires careful planning, hard work, and the right guidance to navigate through the complex process of purchasing a dental clinic. I have always dreamed of owning my own dental practice, but I was unsure of where to begin. I attended numerous seminars and scoured online listings for dental practices on sale, but I struggled to find a clinic that met my expectations. I was overwhelmed by the amount of work and the steps required to make this dream a reality. For instance, I had no idea which attorney or lender to use, and I felt lost in the sea of information. It was during this uncertain period that I connected with Michael. He proved to be a tremendous asset, guiding me through the entire process of purchasing a dental clinic. He patiently answered all of my questions and went above and beyond to help me every step of the way. With his expertise and guidance, I was able to find a clinic that not only met my needs but exceeded my expectations. The transfer of ownership was not without its challenges, but Michael was by my side every step of the way. He fostered a positive relationship between myself and the selling dentist, ensuring a smooth and successful transition. Thanks to Michael's help, I was able to retain a highly experienced team and continue to grow this beautiful dental practice. I am grateful for his expertise and dedication, and I couldn't have achieved this dream without him. I would highly recommend Michael to anyone looking to purchase a dental clinic, as he truly goes above and beyond to make dreams a reality.`,
    author: 'Meng-Ju "Colin" Du - DMD',
    stars: 5,
    publishedAt: "2025-03-10",
  },
  {
    quote: `Michael was great. I had his support 100% during the whole process. I recommend his services to anybody who has decided to sell or buy a practice. Honest, friendly and reliable. I couldn't have done this without your help. Thank you Michael!`,
    author: "Maricela Murillo",
    stars: 5,
    publishedAt: "2024-03-08",
  },
  {
    quote: `Michael goes above and beyond to get the deal done for you. I have done not one but two difficult transactions with him. There were hiccups along the way. He was persistent, always available to talk and had creative solutions to any problem. He has access to some of the best resources in the industry which helped us get the deal done on time and smoothly. Please hire him you won't regret!!`,
    author: "Shilpi Seth",
    stars: 5,
    publishedAt: "2024-03-11",
  },
  {
    quote: `Thank you so much for all of your help in all of my transitions. It is quite safe to say that I would not have been able to do it without you. Your experience and knowledge always helps to keep things in perspective and allows me to hone my energy and attention. Your industry connections are also invaluable and your training allows me to speak to industry professionals as if I too am a seasoned expert. I have nothing but great appreciation and respect for you, and I will see you the next time around.`,
    author: "Jason Cellars",
    stars: 5,
    publishedAt: "2024-03-06",
  },
  {
    quote: `Everything went fine today with the wire transfers. I am sure that you know that. Today has been super busy with the termination of 12 employees and the rehiring of the same. Before I settled down tonight, I thanked God for your hard work, kit gloves and patience with 30 years of my husband's life. This was a major decision for us and the most stressful time of our marriage. We second guessed ourselves and almost pulled out daily. It was challenging in so many ways for us. When we thought the Buyers pulled out, you and Mike Treppa closed this deal. We needed you to know that we appreciated all of the time you spent trying to make everyone happy. We watched you work the numbers in all directions and at the end of the day everyone felt like a winner! Wow! What an amazing amount of effort! We are forever grateful! Thank you so very much! ❤️`,
    author: "Melisa Long",
    stars: 5,
    publishedAt: "2024-03-07",
  },
  {
    quote: `"Be careful what you ask for, because I will get it for you". That is what Michael from Dental Strategies said to me at our first face-to-face meeting. That was March 2023. We were referred to Michael after our practice was on the market for a year with few inquiries. We closed July 31, 2023 with full cash offer to a wonderful couple. That is testimony, thank you Michael.`,
    author: "Keith Long",
    stars: 5,
    publishedAt: "2024-03-10",
  },
  {
    quote: `Working with Michael Njo was an absolute pleasure during the transaction of my dental office. His wealth of professional connections and years of experience proved invaluable, ensuring a seamless process from start to finish. What impressed me most was his responsiveness and willingness to address my numerous questions promptly, even after hours, providing reassurance every step of the way. Michael's ability to find creative solutions in challenging situations was commendable, ultimately satisfying both the buyer and the seller. Thanks to his expert guidance, I am now the proud owner of a thriving dental office that has exceeded my expectations. I have no doubt that I would turn to Michael for his services again in the future, given his unmatched professionalism and dedication to achieving the best possible outcomes for his clients. He comes highly recommended as a dental consultant, and I extend my heartfelt gratitude for his outstanding support throughout the entire journey.`,
    author: "Lawrence Wong",
    stars: 5,
    publishedAt: "2024-03-12",
  },
  {
    quote: `As I approach the end of my pediatric dental career, I want to transition into the next phase of life well. That means being financially prepared in advance, and to leave a great practice to the next person. I'm so glad I have partnered with PTI to make this happen.`,
    author: "Rick Nichols",
    stars: 5,
    publishedAt: "2023-03-02",
  },
  {
    quote: `Going through selling your practice is similar to getting ready to treat a complex dental patient. You need to gather the pre-diagnostic history and information, conduct a thorough exam, and plan a treatment path that is in line with the patient's needs. Working with a professional like Michael, who has developed a well thought out linear path when it comes to selling dental practices, ensured that I was set up with the right candidate and the sale process was executed flawlessly. I am very happy with how things turned out.`,
    author: "Dr. Reza",
    stars: 5,
  },
  {
    quote: `Thank you, Michael, for guiding me through my moment yesterday morning. As Raymund said, you truly are my dental angel. I think the realization of what just happened will sink in sometime next year! You have helped me realize my dreams come true and so much more. I appreciate all the time, patience, and care that you have given during this entire process. I appreciate your guidance as a mentor and especially as a friend.`,
    author: "Roy",
    stars: 5,
  },
  {
    quote: `I attended the seminar with my spouse, who is the dentist, so I'm coming from a non-dental background. I came in with some knowledge of the dental career timeline and practice acquisition, and was blown away by how much more I learned in one day. Dr. Njo and the entire team taught at a level I could understand; everyone answered questions thoroughly, and my confidence in our ability to thrive in dentistry rose by more than I could have hoped.`,
    author: "Rebecca",
    stars: 5,
  },
  {
    quote: `Dr. Njo and the Practice Transitions Institute have created a beautiful and comprehensive look into the lifespan of a dental career. They address how to plan for a successful career, navigate and avoid common pitfalls as both an associate and practice owner, as well as prepare for early retirement with a comfortable future ahead of you! It is catered to teach valuable principles to practitioners at any point in their careers, and the interactive presentations really bring that home.`,
    author: "Teagan Willes, DDS",
    stars: 5,
  },
  {
    quote: `Hi Michael!! For what's worth… I just wanted to say I personally felt today's workshop was the best. The energy was so good and I am so excited about the new team members. Thank you for always keeping things real with a positive note!!`,
    author: "Karrie",
    stars: 5,
  },
  {
    quote: `Hi Dr. Njo, I'm reaching out to you because of all of the dental field professionals I know, I think you are the most qualified to answer my question(s). My overarching question relates to the advice that I've heard several professionals offer about practice acquisition, which is to 'buy the biggest practice you can handle.' I have been actively informing myself on details of practice acquisition and management over the last few months. I have been listening to the Shared Practices podcast (so far I've listened to over 30 hours of practice acquisition specific information), I read your Dental Practice Transitions Handbook, I read The Million Dollar Dentist, I've read various resources from Breakaway Practices, Next Level Practices, and The Lifestyle Practice. Most of my learning helps me know what I don't know and what professionals I will need to help me in every step of my future.`,
    author: "T.W.",
    stars: 5,
  },
  {
    quote: `I was into year 4 of trying to sell my practice. I had been with 3 well known brokers without success. A trusted colleague knew my situation, knew I was ready to close the doors and implored me to call Michael. He said: 'Michael helped me resolve a difficult situation, he's different, he's special, and he will help you. You can trust him!' From day one the experience with Michael was different. He stated he was a transition specialist, different than a traditional broker and his approach was based on relationships he had formed. His goal was to create a win win situation matching a seller to the right buyer. Michael gave me hope, asked for my trust, and within 2 months introduced me to a terrific person, fine dentist, and a great match for my practice. Within 2 more months a favorable deal was on the table and soon thereafter the deal was closed and the funds were in my bank. Michael served me well, he was consistent, organized, found me a good match and got the job done! Thank you Michael well done Sir, as I am forever grateful!`,
    author: "Keith Boxerman, D.D.S.",
    stars: 5,
  },
  {
    quote: `Dear Michael, I just want to express my gratitude to you for the amazing meeting. So much positive information and graceful solutions, I really appreciate it. Thank you!`,
    author: "Val",
    stars: 5,
  },
  {
    quote: `Thank you Michael for everything you did for me but even more my family. My dad is in a much better place, the local dental society is pretty shook up because some think he was still working so there are a lot of scared dentists. But you and I know my dad checked every box for preexisting conditions but if his death encourages people to wear masks that is helpful.`,
    author: "Lee",
    stars: 5,
  },
  {
    quote: `Thank you for guiding me through my moment yesterday morning. As Raymund said, you truly are my dental angel. I think the realization of what just happened will sink in sometime next year! You have helped me realize my dreams come true and so much more. I appreciate all the time, patience and care that you have given during this entire process. I appreciate your guidance as a mentor and especially as a friend. You have a very special talent, gift, and integrity of character. I sincerely thank you for being you.`,
    author: "Michelle",
    stars: 5,
  },
  {
    quote: `Michael, I truly do appreciate all that you have done in the office. Last year at this same time my staff was unhappy, rude to one another and I was extremely unhappy with them. There were days that I wanted to clean house and start with a new staff. I love practicing dentistry but dislike the pettiness and how truly mean women can be to one another. I am seeing an improvement and the mood in the office is improving and I know that this is the direct result of your participation in the practice. You have done a great job. Wishing you a wonderful New Year.`,
    author: "Lois",
    stars: 5,
  },
  {
    quote: `Michael, I just want to say THANK YOU for being so instrumental in the purchase of my practice. I have been so fortunate of meeting you and working with you for the past (almost) two years. I still can't believe that we did it! Now, it is going to take lots of work to get to where I want to be, but purchasing the practice (this practice) is a great beginning and I owe you soo much. Please let me know when you are around this area to take you to a good lunch or dinner, which is the least I can do to show you my appreciation.`,
    author: "Eugenio",
    stars: 5,
  },
  {
    quote: `This past week we had our first full team workshop with Michael. What a fantastic experience! Michael was able to articulate the practice vision in such a way that the whole team left the meeting energized and motivated to work with and for each other to achieve our goals. If you are looking for a consultant to help take your practice to the next level, I highly recommend you reach out to Michael.`,
    author: "Peter Igler",
    stars: 5,
  },
  {
    quote: `After your presentation, our spirits were high! Michael, you have a really nice way of getting down to business with such finesse. You made so many really good points in such an entertaining way. Thank you for coming and hanging out with us. I look forward to implementing your ideas into our SOPs next week. Your input will take us to the next level.`,
    author: "Christina",
    stars: 5,
  },
  {
    quote: `I want to thank you from the bottom of my heart for everything you've done for me. Without you, I would not have bought this practice and become an owner so quickly. You taught me how to purchase and manage a dental practice, and more importantly, how to think as a business owner. These are valuable lessons that will stick with me forever.`,
    author: "Nelson Wong",
    stars: 5,
  },
  {
    quote: `Thank you so much for your time you gave us tonight as well as the expertise you shared. You have been such a big help with the Dugoni Business Club and I really appreciate everything you have done for me and us. I have already received great feedback and know your event was a success!`,
    author: "Merlin",
    stars: 5,
  },
  {
    quote: `First I would like to say thank you for taking the time to get the team together. I think the meeting went great, and we all left with a positive mindset. The energy was uplifting. Thank you, Michael!`,
    author: "Michelle",
    stars: 5,
  },
  {
    quote: `Hi Michael, this is Jenn, Stephanie's associate. It was great finally meeting you today! What you did for the team is amazing and I can feel the positive energy flowing. I just wanted to say thank you and to touch base. I like asking questions, so you might hear from me every so often!`,
    author: "Jenn",
    stars: 5,
  },
  {
    quote: `I can't even find the words. I am truly grateful for you! Of all of the things to come out of opening my own office this was such a blessing. I appreciate all of your help and guidance. I hope that through the course of our relationship I can give back to you what you have given to me.`,
    author: "Dominique",
    stars: 5,
  },
  {
    quote: `Thank you so much for all your help with our transition. Heartbreaking circumstances, but we couldn't be more thankful that the outcome is good for both our family and our dear friend. I will pass your information along to my brother and encourage him to reach out to you. We wish you the best as well. God bless!`,
    author: "Sandy and Shelby",
    stars: 5,
  },
  {
    quote: `I just want to circle back to the last night conversation and say from the bottom of my heart thank you again. Thank you for teaching me how to deal with personnel and how to hold my ground without being mean or offensive. You are amazing. Thank you for being here for me, holding my hand, and showing me the way. I admire and appreciate you.`,
    author: "Val",
    stars: 5,
  },
  {
    quote: `I always intended on selling the practice before I lost my skills, but not before I lost my fire. I am not sure if I succeeded, but if the answer is yes, then you had a lot to do with it. I know that you were my coach through this process, but perhaps even more than that, you were my cheerleader. You believed in me and never let me settle for anything less than what you knew was possible. I am very thankful that you were in my corner through this journey.`,
    author: "Jason",
    stars: 5,
  },
  {
    quote: `Dear Michael, I just want to write to thank you for all you have done for me and the office. Since your arrival, my office has been in such a great order that everyone knows their responsibilities and how to be accountable. The practice is running smoothly right now with the associate doctors doing very well. Our revenue has gone from being on track to hit $3M to now on track to hit $4.4M for the year. Thank you for helping me look for a second practice to purchase and for helping with collections. Without you, none of this is possible. I am grateful you have come to our office and our lives.`,
    author: "Arthur",
    stars: 5,
  },
  {
    quote: `The residents shared with me how informative and invaluable your presentation was. I would definitely like you back next year. You can spend half or the whole day with us. Whatever you need.`,
    author: "Howard Chi",
    stars: 5,
  },
  {
    quote: `Everything has gone real smoothly with the whole transaction up to this point. I think the whole thing is a real blessing to our family. It is all because of you! Thanks. Keep in touch! I know I will need some advice about various management issues in the future.`,
    author: "Monte Smith DDS",
    stars: 5,
  },
  {
    quote: `Thank you so much for helping us develop as a team. We could not have come this far without your help.`,
    author: "Lynn",
    stars: 5,
  },
  {
    quote: `Wednesday's meeting was great. The team is really coming together. It has been a journey and one not possible without your patience and sincerity. Your ability to transmit your passion and belief in the profession and teaching people to walk that walk has made all the difference in the office. Thank you also for holding my hand as the practice transferred and helping me work through the financial problems associated with that transfer. I know that the office has a long way to go, and I can see the path and a time coming when I can just do dentistry. Thank you again.`,
    author: "Lois",
    stars: 5,
  },
  {
    quote: `Hi Michael, just wanted to thank you again for a job well done. You made what could have been a long and difficult process relatively painless. I look forward to Jack's continuing success with the practice and will do everything I can to expedite that.`,
    author: "Al",
    stars: 5,
  },
  {
    quote: `It's my final day here with Dr. Carkeet, and I just wanted to take a moment to say thank you. I've learned a lot from you this past year, and I really appreciate your time and valuable knowledge.`,
    author: "Dana",
    stars: 5,
  },
  {
    quote: `Just wanted to say it was great seeing you today and thank you for our meeting. You are the only person I know who can make a two hour meeting very entertaining! You are very motivating and have a great sense as to how an office should run.`,
    author: "Krissy",
    stars: 5,
  },
  {
    quote: `All great teams have good players, coaches, and management. That's why we've brought Michael aboard. He's helping us to become better leaders and managers first, and his guidance is helping us build the team we want to be.`,
    author: "Steve",
    stars: 5,
  },
  {
    quote: `We are looking forward to working with Michael Njo to help change the culture of the MPDG. Our retreat was the most productive in my 30 years here, and I am excited to do the hard work that will make a difference for all of us. The change needs to start with the partners, and communication between us all needs to be open, constructive, and effective. Although this will be a work in progress, I am confident that we should see some immediate results.`,
    author: "Mic",
    stars: 5,
  },
  {
    quote: `I have been meaning to email you and tell you how much the bonus system is appreciated. It has been a great motivator for the team, and we appreciate the structure and support you helped us put in place.`,
    author: "Kim C",
    stars: 5,
  },
  {
    quote: `Michael, what you did was incredible, gracious, professional, and a win-win in every way. I poured my heart into the new office, and your help made an enormous difference.`,
    author: "Lee",
    stars: 5,
  },
  {
    quote: `Very insightful book! I found the chapters in this book extremely informative. It covers topics that every Dentist should know, but are rarely talked about in dental school or dental circles. It was a great read coming right out of dental school. I highly recommend.`,
    author: "Dr. A. Jaraha",
    stars: 5,
  },
  {
    quote: `In Dental Practice Transitions Handbook, Dr. Michael A. Njo deftly navigates the ever-changing landscape of dental practice transitions, providing insightful advice and guidance to dental professionals at any stage of their career. Dr. Njo's approach emphasizes the importance of careful planning and educated decision-making to ensure long-term success in a field that has seen significant changes in recent years. The ideal audience for Dental Practice Transitions Handbook is dental professionals at any stage of their career, particularly those who are considering a transition, such as a partnership, acquisition, or sale of a practice. I wholeheartedly recommend Dental Practice Transitions Handbook by Dr. Michael A. Njo.`,
    author: "Technoguru",
    stars: 5,
  },
  {
    quote: `Dr. Njo is very knowledgable on all aspects of private practice dentistry. Reading this book will give you a lot of valuable insight to what decisions you should and shouldn't make in order to maximize your success in your dental career.`,
    author: "Amazon Customer",
    stars: 5,
  },
  {
    quote: `I listened to the author lecture about this book and the topic. I have started reading it and am so thankful that I have the resource at my fingertips!`,
    author: "Sloane",
    stars: 5,
  },
  {
    quote: `I began working with Dr. Michael Njo in 2006 during the purchase of a highly respected prosthodontic practice. While the practice was already well established, transitioning ownership at that level required thoughtful leadership and experienced guidance.

Dr. Njo was instrumental in making that transition seamless. He helped me establish credibility as the new owner, maintain patient confidence, and guide an established team through change with clarity and professionalism. His business and team coaching strengthened systems, workflows, and accountability, and his ability to coach people through change while maintaining morale was invaluable.

His leadership coaching had an equally meaningful impact. He helped me create a culture rooted in pride, expertise, and professionalism, and supported my growth not only as a practice owner but as a leader within the broader dental community.

I firmly believe that without his guidance, the transition would have been far more challenging and my success significantly slower to achieve. His influence sharpened my leadership, strengthened the practice, and accelerated meaningful, sustainable growth. I recommend Dr. Michael Njo without reservation to any clinician seeking a successful transition and sustained, high-level practice performance.`,
    author: "Diana Fat, DDS",
    stars: 5,
    publishedAt: "2026-01-09",
  },
  {
    quote: `I had the privilege of meeting Michael through my dental architect, who highly recommended him. At the time, I was already working with a startup and business coach, but I was dissatisfied with the level of service relative to the fees I was paying. Despite the premium cost, most of my interactions were with assistants rather than the coach directly. In contrast, Michael is consistently accessible by text, email, or phone and provides direct, hands-on guidance. He has a strong understanding of the business aspects of running a dental practice and has supported my startup office in multiple areas, including leadership development, staff management, and overall business coaching. I feel very fortunate to have worked with him and would confidently recommend his services to any dentist seeking to grow their practice in a thoughtful and effective way.`,
    author: "John Yun",
    stars: 5,
    publishedAt: "2026-01-10",
  },
  {
    quote: `When I first started working with Michael at Dental Strategies, I wasn't sure exactly how he could help my practice. I quickly learned that the key was actively reaching out and using him as a resource, and I'm so glad I did. Over the past several years, Michael has had a profound impact on both my professional and personal life. He's been instrumental in helping me improve my communication skills and coaching me through the complexities of managing staff effectively. What sets him apart is his ability to serve as an excellent liaison between me and my team. My staff knows they can turn to him with questions or concerns, which has created a valuable support system for everyone. The results speak for themselves: Michael has significantly strengthened my relationship with my office manager and helped us achieve consistent growth year after year. For the right practice, Michael is an exceptional resource, and I recommend him without reservation.`,
    author: "Matthew Asaro",
    stars: 5,
  },
  {
    quote: `Mike Njo was instrumental in helping me relocate from Chicago to California and guiding me through my practice acquisition. His book and webinars were also incredibly helpful, offering clear, practical insight throughout the process. Mike combines deep industry knowledge with genuine care and professionalism. I'm very grateful for his guidance and highly recommend him to any dentist considering a transition or practice purchase.`,
    author: "J C",
    stars: 5,
    publishedAt: "2025-12-11",
  },
  {
    quote: `We confidently recommend Dr. Michael Njo to our dental clients who are seeking thoughtful, results-driven coaching grounded in real-world ownership experience. Dr. Njo understands that a dental practice is both a clinical operation and a closely held business. His coaching helps dentists make smarter operational and strategic decisions that improve profitability, strengthen leadership, and build long-term practice value. What sets Dr. Njo apart is his ability to meet clients where they are. From associates preparing for ownership to established practice owners planning for growth or transition, his guidance is clear, disciplined, and aligned with each doctor’s goals. For dentists who want to run stronger practices and create meaningful long-term value, Dr. Njo is a trusted and highly effective advisor.`,
    author: "The Phillips Group",
    stars: 5,
    organization: "The Phillips Group",
    source: "alignable",
  },
  {
    quote: `Michael is one of the most knowledgeable, well-rounded, and integrous Consultants in the business. He is very supportive of others in the industry and is diligent in his recommendations and is a tremendous communicator. He has helped navigate numerous transitions with both buyers and sellers of dental practices with his clarity and engagement.`,
    author: "Mary Lynn Wheaton",
    organization: "MLW Customized Consulting",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `I highly recommend Dr. Njo for dental consulting services.`,
    author: "Parisa Shahi",
    organization: "San Mateo Prosthodontics",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `I recommend Dental Strategies. Michael was very insightful and helpful in a recent transaction.`,
    author: "Michael Kowalski",
    organization: "Michael Kowalski, D.D.S., J.D., A.P.C.",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `Works in a timely fashion. Clients appreciate his knowledge of dental practices.`,
    author: "Linda Brown",
    organization: "LDM Commercial",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `Highly recommend Michael's services. His expertise and superb service are unmatched.`,
    author: "Osvaldo “Ozzie” Paz",
    organization: "U.S. Bank",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `Highly recommend Michael for all things related to your dental practice's growth and success!`,
    author: "Kristen Maude",
    organization: "Gargle - Dental Marketing",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `I highly recommend Dr. Njo and his great team.`,
    author: "David Alpan, DDS, MSD, Ltd.",
    organization: "Alpan Orthodontics",
    stars: 5,
    source: "alignable",
  },
  {
    quote: `Thanks so much for the important role you've played in such a major transition in our lives. We are thrilled with pretty much everything about where we are now, and we appreciate the role you played in helping us get here. Thanks!`,
    author: "Michael and Courtney Wounacott",
    stars: 5,
    publishedAt: "2012-09-04",
  },
  {
    quote: `Thank you for your help! I can see the light at the end of the tunnel.`,
    author: "Andrew Wang, DDS",
    stars: 5,
    publishedAt: "2019-01-17",
  },
  {
    quote: `Working with Michael has been the best decision I made in helping me transition in my business needs. He's very personable and always has your best interest at heart. He also has a strong network referral team to help you navigate through any questions you may have. Highly recommend him for consulting services!`,
    author: "David",
    stars: 5,
  },
  {
    quote: `Thank you for taking time out of your busy schedule for me this morning. Really I have no complaints. I am happy with where I'm at. Michael, I just want to say that dentistry is a better place with you in it!`,
    author: "Christina",
    stars: 5,
  },
  {
    quote: `Late fall of 2020 I decided to sell my general dental practice after 31 years of practicing. Through a friend I was introduced to Michael. We had an excellent initial conversation discussing what I had in mind, the reason for selling my office, details of the process, and the timeline I was looking at. What I appreciated the most about working with Michael was that he did not have a slew of individuals lined up to come and kick the tires and waste precious time and emotions. Michael presented two closely vetted potential candidates. The way Michael sets up the contracts and agreements minimizes the potential pitfalls that many buyers and sellers fall into. Michael is an expert who has developed a well-thought-out linear path when it comes to selling dental practices. He set me up with the right candidate and facilitated the sale process well. I am very happy with how things turned out.`,
    author: "Reza",
    stars: 5,
  },
  {
    quote: `Thank you for your call this morning. It has been great having you by my side throughout this process as a guide and mentor. The thing I am most appreciative about is how available you have been for advice. Going through the uncharted territory of buying this practice, there were always times when I would be talking with someone and did not know what the norm was, and it was great to have you in my corner to run things by as a seasoned vet. Your early advice on how to negotiate my meetings with the seller and how to deal with his broker was incredibly helpful. It was also very nice to have someone who has gone through this process so many times give me a bird's-eye view of the entire process. You made it clear at the beginning what the process was, what order everything came in, and what I would need for each step. It has been a pleasure working with you so far, and I am very happy to have worked with you and hope to continue working with you.`,
    author: "Jason",
    stars: 5,
  },
  {
    quote: `Thanks for everything. I can't thank you enough for making this transition go very smoothly.`,
    author: "Hui",
    stars: 5,
  },
  {
    quote: `I will definitely be in touch, because the residents this year really enjoyed hearing your presentation.`,
    author: "Michelle",
    stars: 5,
    organization: "UMC Residents, Fresno",
  },
  {
    quote: `Just want to say how thankful I am to have met you and that you have not given up on me. I am a little slow, but I will eventually get this. Good things are happening day by day.`,
    author: "Craig",
    stars: 5,
  },
  {
    quote: `You really did an amazing job working with all the partners and I'm excited to learn from you and become a better manager and partner. I'm grateful for you.`,
    author: "Ryan",
    stars: 5,
  },
  {
    quote: `Michael, I poured my heart into the new office and I kept telling myself it was real, but this has been a long road. I shared with a few colleagues close to me and what you did was incredible. I know there are no guarantees in life, but you can do things to become successful. I truly believe this was a win-win for everyone. Thank you for your hard work and perseverance. I am glad we will get to continue our working relationship. I have gotten to know you over the years and see you more as my friend than a broker.`,
    author: "Lee",
    stars: 5,
  },
  {
    quote: `Thank you for ushering in a new era of collaborative harmony for our organization! I can't thank you enough for the peace of mind that you've already brought into my life.`,
    author: "Sue",
    stars: 5,
    publishedAt: "2018-10-08",
  },
  {
    quote: `Thank you Michael for all that you do! I really appreciate the bonus that you helped me get. Thank you for the time you put into MPDG.`,
    author: "Nicole",
    stars: 5,
    organization: "Ventura Thompson Family",
  },
  {
    quote: `Thank you so much for the beautiful orchid arrangement. Valod was so impressed with your business knowledge, and he often said he wished we had met you sooner because things would have transpired very differently. Thank you for your time and effort in facilitating the sale.`,
    author: "Jessica",
    stars: 5,
  },
  {
    quote: `We are thrilled to have you! Thank you for the guidance and positive enthusiasm you share with me. I love my job and your advice helps me to grow. I appreciate all you do.`,
    author: "Jan",
    stars: 5,
    publishedAt: "2011-01-26",
  },
  {
    quote: `Thank you so much for all your help and expertise. You have helped me grow, learn, and transition well. Looking forward to all that's ahead!`,
    author: "Brittany",
    stars: 5,
  },
];

export const testimonialPages: TestimonialPage[] = (() => {
  const seen = new Map<string, number>();
  const orderedTestimonials = testimonials
    .map((testimonial, index) => ({ ...testimonial, _index: index }))
    .sort(sortByNewest);

  return orderedTestimonials.map((entry) => {
    const testimonial = {
      quote: entry.quote,
      author: entry.author,
      stars: entry.stars,
      publishedAt: entry.publishedAt,
      receivedAt: entry.receivedAt,
      organization: entry.organization,
      source: entry.source,
      feature: entry.feature,
    };
    const base = slugify(testimonial.author || "testimonial");
    const nextCount = (seen.get(base) || 0) + 1;
    seen.set(base, nextCount);
    const slug = nextCount === 1 ? base : `${base}-${nextCount}`;

    return {
      ...testimonial,
      slug,
      excerpt: buildExcerpt(testimonial.quote),
      photo: portraitForSlug(slug),
    };
  });
})();

/**
 * Most recent 5-star client review. `testimonialPages` is already sorted
 * newest-first by publication or received date. Used by the
 * homepage hero to surface fresh social proof.
 */
export const getLatestFiveStarTestimonial = (): TestimonialPage | undefined =>
  testimonialPages.find(
    (testimonial) => testimonial.stars === 5 && Boolean(testimonial.publishedAt || testimonial.receivedAt),
  );

const FEATURED_NAMED_AUTHORS = [
  "Tony Choi",
  "Brian Valle",
  "G. Allen Herrera, DDS",
  "Blaine Leeds",
  "Gregory Baird",
  "Lawrence Wong",
  "Dr. Lee Boese",
  "Ankit Sidana",
] as const;

export const getFeaturedNamedTestimonials = (): TestimonialPage[] =>
  FEATURED_NAMED_AUTHORS.map((author) =>
    testimonialPages.find((testimonial) => testimonial.author === author),
  ).filter((testimonial): testimonial is TestimonialPage => Boolean(testimonial));
