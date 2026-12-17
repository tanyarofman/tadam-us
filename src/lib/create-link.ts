/**
 * The /create link for a blog article: `?event=<id>` picks the matching event in the wizard (src/scripts/create.ts),
 * so a reader of "60th birthday party ideas" lands on "Milestone birthday" already chosen.
 * Event ids are the tiles in src/content/create.ts. No match: the plain /create link.
 */
import { CREATE_URL } from "../config/pricing";

/** First match wins: the slug is checked before the category. An empty id: no event fits, the plain link. */
const BY_SLUG: [RegExp, string][] = [
  [/valentines|galentines/, ""],
  [/(18th|21st|25th|30th|40th|50th|60th|65th|70th|75th|80th|90th)-birthday|sweet-16/, "round-birthday"],
  [/birthday/, "birthday"],
  [/mitzvah/, "bar-bat"],
  [/bachelorette|hen-party|stag-do/, "bachelor"],
  [/baby-shower/, "shower"],
  [/anniversary/, "anniversary"],
  [/wedding|bridal|newlywed|engagement|couples-shower|mr-and-mrs|stag-and-doe|rehearsal/, "wedding"],
  [/retirement/, "farewell"],
  [/reunion/, "reunion"],
  [/office/, "toast"],
  [/team|icebreaker/, "teambuilding"],
];
const BY_CATEGORY: Record<string, string> = {
  Birthdays: "birthday",
  "Bar and bat mitzvah": "bar-bat",
  "Weddings and events": "wedding",
  "Companies and teams": "teambuilding",
  "Holidays and family": "family",
};

export function articleEvent(slug: string, category: string): string | undefined {
  return (BY_SLUG.find(([re]) => re.test(slug))?.[1] ?? BY_CATEGORY[category]) || undefined;
}

export function createLink(slug: string, category: string): string {
  const event = articleEvent(slug, category);
  return event ? `${CREATE_URL}/?event=${event}` : CREATE_URL;
}
