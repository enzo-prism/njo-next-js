export type ProfileTab = "overview" | "news";

const newsSectionIds = new Set([
  "happy-new-year-2027",
  "mouthpiece-life-cycles-article",
  "dental-entrepreneur-fest-2027-kickoff",
  "merry-christmas-2026",
  "testimonial-justus-williams-dec-24",
  "backstage-business-spotlight-dec-23",
  // The Reinvention hash opens the film on Overview.
  "dental-entrepreneur-fest-2027-panelist",
  "pti-2027-seminar-series",
  "tony-choi-practice-sale",
  "practice-ownership-in-the-classroom",
  "dugoni-business-club-leaders",
  "dugoni-friends-and-classmates",
  "board-service-and-dental-innovation",
  "backstage-friends-and-partners",
  "practice-milestones-and-teamwork",
  "when-clients-become-friends",
  "insurance-playbook-webinar-reminder",
  "handbook-70-percent-of-collections",
  "finverified-advisory-board",
  "dugoni-school-lunch-and-learn",
  "smcds-associate-workshop",
  "teaching-dental-practice-transitions",
  "best-seller-book",
  "grok-bot-shout-out-thank-you-dr-glenn-vo",
  "hy-smith-loom-video",
  "tpds-2027-leadership-council",
  "howard-farran-dentaltown-review",
  "dr-howard-farran-reviews-second-edition",
  "dr-michael-njo-featured-on-next-level-ceo-tv",
  "dental-practice-transitions-handbook-second-edition-bestseller",
  "dental-lifestyles-40-over-40-2026",
  "irreplaceable-leah-roling",
  "backstage-business-spotlight-michael-njo",
  "peninsula-dental-society-merger",
  "diana-fat-board-of-regents",
  "practice-blueprint-roseville-aug-2026",
  "another-perfect-match",
  "beyond-the-chair-anaheim",
  "panel-of-experts-dinner",
  "industry-leaders",
  "upcoming-events",
  "sacramento-seminar-oct-2026",
  "past-events",
]);

export function resolveProfileTab(search: string, hash: string): ProfileTab {
  const queryTab = new URLSearchParams(search).get("tab");
  const hashId = hash.replace(/^#/, "");
  return queryTab === "news" || newsSectionIds.has(hashId) ? "news" : "overview";
}

export function buildProfileTabPath({
  pathname,
  search,
  hash,
  tab,
}: {
  pathname: string;
  search: string;
  hash: string;
  tab: ProfileTab;
}): string {
  const params = new URLSearchParams(search);
  let nextHash = hash;

  if (tab === "news") {
    params.set("tab", "news");
    if (!newsSectionIds.has(hash.replace(/^#/, ""))) nextHash = "";
  } else {
    params.delete("tab");
    nextHash = "";
  }

  const nextSearch = params.toString();
  return `${pathname}${nextSearch ? `?${nextSearch}` : ""}${nextHash}`;
}
