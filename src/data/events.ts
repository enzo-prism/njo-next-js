export type EventOccurrencePricing = {
  earlyBirdPrice: number;
  earlyBirdDeadlineLabel: string;
  earlyBirdDeadlineDateTime: string;
  standardPrice: number;
  guestPrice: number;
};

export type EventOccurrenceSpeaker = {
  name: string;
  title: string;
};

export type EventOccurrence = {
  id?: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  startDateTime: string;
  endDateTime?: string;
  flyerImage?: string;
  flyerImageAlt?: string;
  headline?: string;
  guestLabel?: string;
  speakers?: EventOccurrenceSpeaker[];
  highlights?: string[];
  pricing?: EventOccurrencePricing;
  registrationPhone?: string;
  registrationPhoneDisplay?: string;
};

export type EventHostOrganization = {
  name: string;
  url: string;
};

export type EventProgram = {
  slug: string;
  category: "seminar" | "workshop" | "conference" | "dinner" | "webinar";
  onlineHost?: EventHostOrganization;
  conferenceHost?: EventHostOrganization;
  venueAddress?: { addressLocality: string; addressRegion: string; addressCountry: string };
  relatedLinks?: { label: string; href: string }[];
  archiveLabel?: "Completed";
  registrationLabel?: string;
  confirmedPanelist?: boolean;
  registrationStatus: "Registration Open" | "Details to follow";
  scheduleLabel?: string;
  title: string;
  nextDateLabel: string;
  nextDateTime: string;
  endDateTime?: string;
  timeLabel: string;
  locationLabel: string;
  description: string;
  highlights?: string[];
  upcomingDates?: EventOccurrence[];
  completedEventsLabel?: string;
  registrationUrl?: string;
};

export type UpcomingEventProgram = EventProgram & {
  nextOccurrence: EventOccurrence;
  upcomingDates: EventOccurrence[];
  completedOccurrences: EventOccurrence[];
};

function parseDateTime(value: string): number {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    throw new Error(`Invalid event date-time: ${value}`);
  }
  return timestamp;
}

function getProgramOccurrences(program: EventProgram): EventOccurrence[] {
  if (program.upcomingDates?.length) return [...program.upcomingDates];

  return [
    {
      dateLabel: program.nextDateLabel,
      timeLabel: program.timeLabel,
      location: program.locationLabel,
      startDateTime: program.nextDateTime,
      endDateTime: program.endDateTime,
    },
  ];
}

export function isEventOccurrenceUpcoming(occurrence: EventOccurrence, referenceDate: Date): boolean {
  // A date-only event has no confirmed time; retain the whole Pacific calendar day.
  const lastDate = occurrence.endDateTime ?? occurrence.startDateTime;
  if (/^\d{4}-\d{2}-\d{2}$/.test(lastDate)) {
    const pacificDay = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(referenceDate);
    return lastDate >= pacificDay;
  }
  const eventEnd = occurrence.endDateTime || occurrence.startDateTime;
  return parseDateTime(eventEnd) >= referenceDate.getTime();
}

export function isOccurrenceEarlyBirdAvailable(
  occurrence: EventOccurrence,
  referenceDate: Date,
): boolean {
  if (!occurrence.pricing) return false;
  return parseDateTime(occurrence.pricing.earlyBirdDeadlineDateTime) >= referenceDate.getTime();
}

export function getOccurrenceRegistrationPrice(
  occurrence: EventOccurrence,
  referenceDate: Date,
): number | undefined {
  if (!occurrence.pricing) return undefined;
  return isOccurrenceEarlyBirdAvailable(occurrence, referenceDate)
    ? occurrence.pricing.earlyBirdPrice
    : occurrence.pricing.standardPrice;
}

/**
 * Sorts cards by the next remaining date without mutating the editorial source.
 * Callers inject the reference date so rendering and tests use the same clock.
 */
export function getUpcomingEventPrograms(
  referenceDate: Date,
  programs: readonly EventProgram[] = eventPrograms,
): UpcomingEventProgram[] {
  const upcoming = programs.flatMap((program) => {
    const occurrences = getProgramOccurrences(program).sort(
      (left, right) => parseDateTime(left.startDateTime) - parseDateTime(right.startDateTime),
    );
    const upcomingDates = occurrences.filter((occurrence) => isEventOccurrenceUpcoming(occurrence, referenceDate));

    if (upcomingDates.length === 0) return [];

    const nextOccurrence = upcomingDates[0];
    const completedOccurrences = occurrences.filter(
      (occurrence) => !isEventOccurrenceUpcoming(occurrence, referenceDate),
    );

    return [
      {
        ...program,
        nextOccurrence,
        nextDateLabel: nextOccurrence.dateLabel,
        nextDateTime: nextOccurrence.startDateTime,
        timeLabel: nextOccurrence.timeLabel,
        locationLabel:
          upcomingDates.length === 1 ? nextOccurrence.location : `${upcomingDates.length} locations available`,
        upcomingDates,
        completedOccurrences,
        completedEventsLabel:
          completedOccurrences.length > 0
            ? `${completedOccurrences.length} completed ${completedOccurrences.length === 1 ? "date" : "dates"}`
            : undefined,
        scheduleLabel: `${upcomingDates.length} ${upcomingDates.length === 1 ? "date" : "dates"}`,
      },
    ];
  });
  return upcoming.sort((a, b) => parseDateTime(a.nextDateTime) - parseDateTime(b.nextDateTime));
}

export type PreviousEventProgram = EventProgram & {
  completedOccurrences: EventOccurrence[];
};

/**
 * Builds the Previous Events grouping: every completed occurrence from the
 * editorial programs, including programs with no upcoming dates left (which
 * `getUpcomingEventPrograms` drops entirely). Occurrences sort newest first
 * inside each program, and programs sort by their most recent completed date.
 * Like `getUpcomingEventPrograms`, this never mutates the editorial source.
 */
export function getPreviousEventPrograms(
  referenceDate: Date,
  programs: readonly EventProgram[] = eventPrograms,
): PreviousEventProgram[] {
  return programs
    .map((program) => {
      const completedOccurrences = getProgramOccurrences(program)
        .filter((occurrence) => !isEventOccurrenceUpcoming(occurrence, referenceDate))
        .sort(
          (left, right) => parseDateTime(right.startDateTime) - parseDateTime(left.startDateTime),
        );
      return { ...program, completedOccurrences };
    })
    .filter((program) => program.completedOccurrences.length > 0)
    .sort(
      (left, right) =>
        parseDateTime(right.completedOccurrences[0].startDateTime) -
        parseDateTime(left.completedOccurrences[0].startDateTime),
    );
}

export const eventPrograms: EventProgram[] = [
  {
    slug: "mastering-your-dental-transition",
    category: "seminar",
    registrationStatus: "Registration Open",
    title: "Mastering Your Dental Transition Into and Out of Practice",
    nextDateLabel: "April 10, 2026",
    nextDateTime: "2026-04-10T08:00:00-07:00",
    timeLabel: "8am - 3pm",
    locationLabel: "6 locations available",
    description:
      "Whether entering, expanding, or exiting your career, careful planning matters. Dr. Michael Njo and Practice Transitions Institute experts explain the decisions, tradeoffs, and professional coordination involved at each stage of a dental practice transition.",
    highlights: [
      "Negotiate a win-win practice transition",
      "Understand the economic climate and its effect on practice value and ownership",
      "Develop clear associate and partnership agreements safeguarding your interests and fostering collaboration",
      "Determine the value of a practice",
      "Maximize your practice value for a lucrative transition",
      "Avoid tax pitfalls by structuring the sale to minimize tax liability and maximize financial gains",
    ],
    upcomingDates: [
      {
        dateLabel: "April 10, 2026",
        timeLabel: "8am - 3pm",
        location: "Orange County, CA",
        startDateTime: "2026-04-10T08:00:00-07:00",
        endDateTime: "2026-04-10T15:00:00-07:00",
      },
      {
        dateLabel: "July 17, 2026",
        timeLabel: "8am - 3pm",
        location: "San Francisco, CA",
        startDateTime: "2026-07-17T08:00:00-07:00",
        endDateTime: "2026-07-17T15:00:00-07:00",
      },
      {
        id: "sacramento-seminar-oct-2026",
        dateLabel: "October 2, 2026",
        timeLabel: "8am - 3pm",
        location: "Sacramento, CA",
        startDateTime: "2026-10-02T08:00:00-07:00",
        endDateTime: "2026-10-02T15:00:00-07:00",
        headline: "Before you buy, expand, partner, or sell / Know your options",
        speakers: [
          { name: "Liz Armato", title: "COO" },
          { name: "Dr. Michael Njo", title: "Founder & Lead Transition Consultant" },
        ],
        highlights: [
          "Which transition path may be right for you: start-up, associate buy-in, partnership, private sale, or DSO",
          "When to begin preparing—and why timing can dramatically affect your options",
          "How to evaluate a practice or opportunity beyond the asking price",
          "What buyers are looking for in today's market",
          "How to build the right advisory team and create a transition timeline that protects your future",
        ],
        pricing: {
          earlyBirdPrice: 297,
          earlyBirdDeadlineLabel: "September 2, 2026",
          earlyBirdDeadlineDateTime: "2026-09-02T23:59:59-07:00",
          standardPrice: 397,
          guestPrice: 197,
        },
        registrationPhone: "+18337841121",
        registrationPhoneDisplay: "(833) 784-1121",
      },
      {
        dateLabel: "March 12, 2027",
        timeLabel: "8am - 3pm",
        location: "Anaheim, CA",
        startDateTime: "2027-03-12T08:00:00-08:00",
        endDateTime: "2027-03-12T15:00:00-08:00",
      },
      {
        dateLabel: "July 30, 2027",
        timeLabel: "8am - 3pm",
        location: "San Francisco, CA",
        startDateTime: "2027-07-30T08:00:00-07:00",
        endDateTime: "2027-07-30T15:00:00-07:00",
      },
      {
        dateLabel: "October 15, 2027",
        timeLabel: "8am - 3pm",
        location: "Sacramento, CA",
        startDateTime: "2027-10-15T08:00:00-07:00",
        endDateTime: "2027-10-15T15:00:00-07:00",
      },
    ],
    registrationUrl: "https://practicetransitionsinstitute.com/events/practice-transition-seminar",
    relatedLinks: [
      {
        label: "Read the PTI 2027 Seminar Series end-of-year savings announcement",
        href: "/blog/pti-2027-seminar-series",
      },
    ],
  },
  {
    slug: "leadership-retreat-2026",
    category: "conference",
    registrationStatus: "Registration Open",
    title: "Leadership Retreat",
    nextDateLabel: "June 4-6, 2026",
    nextDateTime: "2026-06-04T09:00:00-04:00",
    timeLabel: "Multi-day",
    locationLabel: "Savannah, GA",
    description:
      "An immersive leadership retreat for practice owners ready to lead with clarity and confidence, hosted by MaryLynn Wheaton and Liz Armato with featured speaker Brian Parsley and a PTI panel on transition readiness that includes Dr. Michael Njo.",
    upcomingDates: [
      {
        dateLabel: "June 4-6, 2026",
        timeLabel: "Multi-day",
        location: "Savannah, GA",
        startDateTime: "2026-06-04T09:00:00-04:00",
        endDateTime: "2026-06-06T17:00:00-04:00",
      },
    ],
    registrationUrl: "https://practicetransitionsinstitute.com/events/leadership-retreat",
  },
  {
    slug: "beyond-the-chair-anaheim",
    category: "workshop",
    registrationStatus: "Registration Open",
    title: "The Dental Practice Beyond the Chair",
    nextDateLabel: "September 25, 2026",
    nextDateTime: "2026-09-25T08:30:00-07:00",
    timeLabel: "8:30 AM – 1:30 PM",
    locationLabel: "The Phillips Group, 2300 E. Katella Ave, Suite 405, Anaheim, CA",
    description:
      "A 5-hour working session for dentists and practice owners. Building Enterprise Value, Intellectual Property, Wealth, and Legacy. Led by Michael A. Njo, DDS, Director, Dental Strategies.",
    highlights: [
      "Redefine practice equity: move from running a clinical job to building a scalable, bankable asset",
      "Master modern valuation: how lenders and buyers evaluate normalized EBITDA, collections, and payer concentration",
      "Monetize intellectual property: turn operational frameworks, team systems, clinical protocols, and brand into transferable enterprise value",
      "Optimize career transition: create clear associate pathways, plan strategic exits early, and protect proceeds with tax-smart strategies",
    ],
    upcomingDates: [
      {
        dateLabel: "September 25, 2026",
        timeLabel: "8:30 AM – 1:30 PM",
        location: "The Phillips Group, 2300 E. Katella Ave, Suite 405, Anaheim, CA",
        startDateTime: "2026-09-25T08:30:00-07:00",
        endDateTime: "2026-09-25T13:30:00-07:00",
      },
    ],
    registrationUrl: "https://practicetransitionsinstitute.com/events",
  },
  {
    slug: "panel-of-experts-2027",
    category: "dinner",
    registrationStatus: "Details to follow",
    title: "Panel of Experts Dinner",
    nextDateLabel: "January 21, 2027",
    nextDateTime: "2027-01-21",
    timeLabel: "Time to be announced",
    locationLabel: "Orange County, CA",
    description:
      "Panel of Experts dinners in Orange County, Thousand Oaks, El Segundo, and Bakersfield in 2027. Time and additional details will be announced.",
    upcomingDates: [
      {
        id: "orange-county-jan-2027",
        dateLabel: "January 21, 2027",
        timeLabel: "Time to be announced",
        location: "Orange County, CA",
        startDateTime: "2027-01-21",
      },
      {
        id: "thousand-oaks-may-2027",
        dateLabel: "May 20, 2027",
        timeLabel: "Time to be announced",
        location: "Thousand Oaks, CA",
        startDateTime: "2027-05-20",
      },
      {
        id: "el-segundo-jul-2027",
        dateLabel: "July 15, 2027",
        timeLabel: "Time to be announced",
        location: "El Segundo, CA",
        startDateTime: "2027-07-15",
      },
      {
        id: "bakersfield-oct-2027",
        dateLabel: "October 21, 2027",
        timeLabel: "Time to be announced",
        location: "Bakersfield, CA",
        startDateTime: "2027-10-21",
      },
    ],
  },
  {
    slug: "panel-of-experts-sacramento-2027",
    category: "dinner",
    registrationStatus: "Details to follow",
    title: "Panel of Experts Dinner",
    nextDateLabel: "October 14, 2027",
    nextDateTime: "2027-10-14",
    timeLabel: "Time to be announced",
    locationLabel: "Frank Fat's Restaurant, Sacramento, CA",
    description: "Panel of Experts dinner at Frank Fat's Restaurant in Sacramento on October 14, 2027. Time and additional details will be announced.",
    upcomingDates: [
      {
        dateLabel: "October 14, 2027",
        timeLabel: "Time to be announced",
        location: "Frank Fat's Restaurant, Sacramento, CA",
        startDateTime: "2027-10-14",
      },
    ],
  },
  {
    slug: "insurance-untangled-2027-playbook",
    archiveLabel: "Completed",
    relatedLinks: [
      {
        label: "Read the December 9 webinar reminder",
        href: "/blog/insurance-playbook-webinar-reminder",
      },
    ],
    category: "webinar",
    onlineHost: { name: "Insurance Untangled", url: "https://www.insuranceuntangled.com/events/" },
    title: "The 2027 Insurance Playbook",
    registrationStatus: "Registration Open",
    nextDateLabel: "December 9, 2026",
    nextDateTime: "2026-12-09T09:00:00-08:00",
    endDateTime: "2026-12-09T11:00:00-08:00",
    timeLabel: "9:00–11:00 AM Pacific / Noon–2:00 PM Eastern",
    locationLabel: "Online",
    description: "Dr. Michael Njo joins Laura Johnston, Sharyn Weiss, Tessina Bullock, and Courtney Staiger for an Insurance Untangled panel on PPO fees, claims, and network changes. The panel covers how to explain a change to patients and what to track in the first 90 days. The December 9 program offered two CE credits.",
  },
  {
    slug: "dental-entrepreneur-fest-2027",
    category: "conference",
    title: "Dental Entrepreneur Fest 2027",
    conferenceHost: {
      name: "Dental Entrepreneur Fest",
      url: "https://dentalentrepreneurfest.com/",
    },
    confirmedPanelist: true,
    registrationStatus: "Registration Open",
    registrationUrl: "https://dentalentrepreneurfest.com/",
    registrationLabel: "View the festival program and registration",
    nextDateLabel: "January 16, 2027",
    nextDateTime: "2027-01-16T08:00:00-05:00",
    endDateTime: "2027-01-16T17:00:00-05:00",
    timeLabel: "Saturday program, 8 AM–5 PM Eastern",
    locationLabel: "Orlando, FL",
    description: "Dr. Michael Njo is a panelist on Saturday, January 16, at Dental Entrepreneur Fest in Orlando. The weekend program continues on Sunday, January 17.",
    archiveLabel: "Completed",
    relatedLinks: [
      {
        label: "Read Dr. Njo’s December 29 invitation to Orlando",
        href: "/blog/dental-entrepreneur-fest-2027-kickoff",
      },
      {
        label: "Read Dr. Njo’s panelist announcement",
        href: "/blog/dental-entrepreneur-fest-2027-panelist",
      },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7535713930191548416/",
      },
      {
        label: "Facebook",
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid0mmhUgZeG6rufZwjpoyBASWqkM7s7e3MmhFosTg4BPKLHyrxNnPg6gZxmmDmKcDSAl&id=61585387898445",
      },
      {
        label: "Instagram",
        href: "https://www.instagram.com/p/Dgpp-x_uucT/",
      },
    ],
  },
  {
    slug: "gargle-growth-summit-2027",
    category: "conference",
    title: "GARGLE: The Growth Summit",
    conferenceHost: {
      name: "Gargle",
      url: "https://gargle.com/",
    },
    venueAddress: {
      addressLocality: "Cancún",
      addressRegion: "Quintana Roo",
      addressCountry: "MX",
    },
    registrationStatus: "Details to follow",
    registrationUrl: "https://practicetransitionsinstitute.com/events",
    registrationLabel: "View summit and interest list details at PTI",
    nextDateLabel: "September 23–25, 2027",
    nextDateTime: "2027-09-23",
    endDateTime: "2027-09-25",
    timeLabel: "Three-day summit",
    locationLabel: "Cancún, Mexico",
    description: "A gathering for dental practice owners on leadership, practice growth and life beyond the chair. PTI has details for dentists interested in attending.",
    archiveLabel: "Completed",
    relatedLinks: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7534010142313455616/",
      },
      {
        label: "Facebook",
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02eCLxkmog16YWikZCJsMG95TNAAgCJuukN8DQVoyCsHTdGU2RBrFU3YySJHppHE6ml&id=61585387898445",
      },
      {
        label: "Instagram",
        href: "https://www.instagram.com/p/Dgdjc9ghnZ5/",
      },
    ],
  },
];
