/** The private dashboard at /analytics: signs in, asks /api/analytics for the numbers, draws them, and keeps them fresh. */
type Visit = { sessions: number; engaged: number; seconds: number };
type Named = Visit & { name: string };
type Totals = Visit & { users: number; newUsers: number; views: number; revenue: number; purchases: number };
type Day = { day: string; search: number; social: number; other: number; direct: number; engaged: number };
type Step = { id: string; label: string; users: number; before: number };
type SearchDay = { day: string; clicks: number; impressions: number; position: number };
type SearchSum = { clicks: number; impressions: number; position: number };
type SearchRow = SearchSum & { name: string };
interface Report {
  range: number; segment: string; timeZone: string; from: string; to: string; builtAt: string; failed: string[]; stale?: boolean;
  totals: { current: Totals; previous: Totals } | null;
  daily: { current: Day[]; previous: Day[] } | null;
  sources: (Named & { group: string; starts: number | null })[] | null;
  ai: Named[] | null;
  landing: (Visit & { path: string })[] | null;
  countries: Named[] | null;
  devices: Named[] | null;
  heat: number[][] | null;
  funnel: Step[] | null;
  actions: Step[] | null;
  pages: { path: string; users: number; views: number; seconds: number; clicks: number | null }[] | null;
  quietPages: { path: string; users: number; seconds: number }[] | null;
  buttons: { name: string; clicks: number }[] | null;
  search: ({ empty?: true; from: string; to: string; daily: SearchDay[]; current: SearchSum; previous: SearchSum; queries: SearchRow[]; pages: (SearchRow & { clicksBefore: number; positionBefore: number | null })[]; almost: SearchRow[] }) | null;
  orders: { started: number; paid: number; free: number; review: number } | null;
  offer?: {
    on: boolean; percent: number; people: Step[] | null;
    places: { id: string; label: string; saw: number; took: number; closed: number }[] | null;
    buyers: { users: number; before: number } | null;
    orders: { started: number; paid: number } | null;
  };
  insights: { tone: "good" | "bad" | "idea"; title: string; text: string }[];
}
interface Live {
  builtAt: string; stale?: boolean; now: number | null; minutes: number[] | null;
  pages: { name: string; users: number }[] | null;
  countries: { name: string; users: number }[] | null;
  actions: { name: string; count: number }[] | null;
  today: { sessions: number; users: number; engaged: number } | null;
}

const LIVE_EVERY = 30_000;
const REPORT_EVERY = 10 * 60_000;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
type Child = Node | string | null | undefined | false;
/** Text always goes in as text: page names and search terms come from outside. */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...children.filter((c): c is Node | string => !!c || c === ""));
  return e;
}
function svg(tag: string, attrs: Record<string, string | number>, text?: string) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text != null) e.textContent = text;
  return e;
}
const num = (n: number) => n.toLocaleString("en-US");
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const share = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "0%");
const dayName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
/** The dates of the period a "Before" number counts: the same number of days, ending the day before `from`. */
const beforeDates = (from: string, range: number) => {
  const back = (n: number) => dayName(new Date(Date.parse(`${from}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10));
  return `${back(range)} to ${back(1)}`;
};
const pageLink = (path: string) => {
  if (!path.startsWith("/")) return path;
  const a = el("a", "", path === "/" ? "Homepage" : path.replace(/^\/blog\/(?=.)/, "").replace(/\/$/, ""));
  a.href = location.origin + path;
  a.target = "_blank";
  a.rel = "noopener";
  a.title = path;
  return a;
};

// ---------- tooltip ----------
const tip = $("[data-tip]");
function hint(target: Element, title: string, rows: [string, string, string?][]) {
  const show = () => {
    tip.replaceChildren(el("div", "sub", title), ...rows.map(([value, name, color]) => {
      const mark = color ? el("i") : null;
      if (mark) mark.style.background = color!;
      return el("div", "", mark, el("strong", "", value), name);
    }));
    tip.hidden = false;
    const r = target.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2))}px`;
    tip.style.top = `${Math.max(8, r.top - tip.offsetHeight - 8)}px`;
  };
  const hide = () => (tip.hidden = true);
  target.addEventListener("pointerenter", show);
  target.addEventListener("focus", show);
  target.addEventListener("pointerleave", hide);
  target.addEventListener("blur", hide);
}
addEventListener("scroll", () => (tip.hidden = true), { passive: true });

// ---------- charts and tables ----------
type Series = { name: string; color: string; values: number[] };
/** Stacked columns. `before` draws the previous period as a dashed line on the same scale. */
function columns(box: HTMLElement, labels: string[], series: Series[], { before, beforeName = "the period before", height = 210, title = "", every }: { before?: number[]; beforeName?: string; height?: number; title?: string; every?: number } = {}) {
  const W = box.clientWidth || 600;
  const [L, B] = [40, 24];
  const totals = labels.map((_, i) => series.reduce((n, s) => n + s.values[i], 0));
  const top = Math.max(1, ...totals, ...(before || []));
  const unit = 10 ** Math.floor(Math.log10(top / 4 || 1));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * unit).find((s) => top / s <= 4) || unit * 10);
  const max = Math.ceil(top / step) * step;
  const y = (v: number) => 8 + (height - B - 8) * (1 - v / max);
  const slot = (W - L) / labels.length;
  const w = Math.min(24, Math.max(2, slot * 0.68));
  const s = svg("svg", { viewBox: `0 0 ${W} ${height}`, height, role: "group", "aria-label": title });
  for (let v = 0; v <= max; v += step) {
    s.append(svg("line", { x1: L, x2: W, y1: y(v), y2: y(v), stroke: v ? "var(--grid)" : "var(--axis)" }), svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, num(v)));
  }
  const skip = every ?? Math.ceil(labels.length / Math.max(2, Math.floor((W - L) / 64)));
  labels.forEach((label, i) => {
    const x = L + i * slot;
    const g = svg("g", { class: "day", tabindex: 0, role: "img", "aria-label": `${label}: ${num(totals[i])}` });
    g.append(svg("rect", { class: "hit", x, y: 0, width: slot, height: height - B }));
    const parts = series.filter((q) => q.values[i] > 0);
    let sum = 0;
    parts.forEach((q, k) => {
      const bottom = y(sum) - (k ? 2 : 0);
      const h = Math.max(1, bottom - y(sum + q.values[i]));
      const r = k === parts.length - 1 ? Math.min(4, h, w / 2) : 0;
      const X = x + (slot - w) / 2;
      g.append(svg("path", { d: `M${X},${bottom}V${bottom - h + r}Q${X},${bottom - h} ${X + r},${bottom - h}H${X + w - r}Q${X + w},${bottom - h} ${X + w},${bottom - h + r}V${bottom}Z`, fill: q.color }));
      sum += q.values[i];
    });
    hint(g, label, [...series.map((q): [string, string, string] => [num(q.values[i]), q.name, q.color]), ...(before ? [[num(before[i]), beforeName] as [string, string]] : [])]);
    if (i % skip === 0) s.append(svg("text", { x: x + slot / 2, y: height - 6, "text-anchor": "middle" }, label));
    s.append(g);
  });
  if (before) s.append(svg("polyline", { points: before.map((v, i) => `${L + (i + 0.5) * slot},${y(v)}`).join(" "), fill: "none", stroke: "var(--ink2)", "stroke-width": 1.5, "stroke-dasharray": "4 4", "pointer-events": "none" }));
  box.replaceChildren(s);
}
function legend(items: [string, string][]) {
  return el("div", "legend", ...items.map(([name, color]) => {
    const i = el("i");
    i.style.background = color;
    return el("span", "", i, name);
  }));
}
/** The first column carries a bar behind its name, sized by `size`. */
function table(head: string[], rows: { cells: (Node | string)[]; size?: number }[], explain: Record<string, string> = {}) {
  if (!rows.length) return el("p", "empty", "Nothing in this period.");
  const biggest = Math.max(1, ...rows.map((r) => r.size || 0));
  const body = el("tbody", "", ...rows.map((r) => {
    const name = el("span", "name", r.cells[0]);
    name.title = name.textContent || "";
    if (r.size) name.style.setProperty("--w", `${(r.size / biggest) * 100}%`);
    return el("tr", "", el("td", "", name), ...r.cells.slice(1).map((c) => el("td", "", c)));
  }));
  const titles = head.map((h) => {
    const th = el("th", "", h);
    th.scope = "col";
    if (explain[h]) th.title = explain[h];
    return th;
  });
  return el("div", "scroll", el("table", "", el("thead", "", el("tr", "", ...titles)), body));
}
const card = (title: string, sub: string, ...content: Child[]) => el("div", "card", el("h3", "", title), sub ? el("p", "sub", sub) : null, ...content);
const missing = () => el("p", "empty", "Google did not answer for this part. It is tried again on the next refresh.");
const visits = (rows: (Visit & { label: Node | string })[] | null | undefined, first: string) =>
  rows ? table([first, "Visits", "Engaged", "Time"], rows.map((r) => ({ size: r.sessions, cells: [r.label, num(r.sessions), share(r.engaged, r.sessions), time(r.seconds)] }))) : missing();

/** Up or down against the period before. `lower` is for numbers where less is better. */
function delta(now: number, before: number, lower = false) {
  if (!before) return el("span", "", now ? "nothing before" : "no change");
  const p = Math.round(((now - before) / before) * 100);
  if (!p) return el("span", "", "no change");
  return el("span", p > 0 !== lower ? "up" : "down", `${p > 0 ? "▲" : "▼"} ${Math.abs(p)}%`);
}
const kpi = (label: string, value: string, note: Node | string) => el("div", "kpi", el("span", "", label), el("b", "", value), typeof note === "string" ? el("span", "", note) : note);

// ---------- the report ----------
let report: Report | null = null;
let redraw: (() => void)[] = [];
const GROUPS: [keyof Day & ("direct" | "search" | "social" | "other"), string][] = [["direct", "Direct"], ["search", "Search"], ["social", "Social"], ["other", "Other"]];
const TONE = { good: "Good news", bad: "Needs attention", idea: "Idea" };

function draw(r: Report) {
  redraw = [];
  const root = $("[data-report]");
  const chart = (paint: (box: HTMLElement) => void) => {
    const box = el("div");
    redraw.push(() => paint(box));
    return box;
  };
  const sections: Node[] = [];
  const before = beforeDates(r.from, r.range);
  $("[data-period]").replaceChildren(el("b", "", `${dayName(r.from)} to ${dayName(r.to)}`), el("span", "", el("i", "", "Before"), before));

  if (r.totals) {
    const { current: c, previous: p } = r.totals;
    const step = (id: string) => r.funnel?.find((s) => s.id === id);
    const opened = step("create_page");
    sections.push(el("div", "card kpis",
      kpi("Visitors", num(c.users), delta(c.users, p.users)),
      kpi("Visits", num(c.sessions), delta(c.sessions, p.sessions)),
      kpi("Engaged", share(c.engaged, c.sessions), delta(c.sessions ? c.engaged / c.sessions : 0, p.sessions ? p.engaged / p.sessions : 0)),
      kpi("Average time", time(c.seconds), delta(c.seconds, p.seconds)),
      kpi("Opened /create", opened ? num(opened.users) : "–", opened ? `${share(opened.users, c.users)} of visitors` : ""),
      kpi("Sales", `$${num(c.revenue)}`, c.purchases ? `${num(c.purchases)} paid` : "none yet"),
    ));
  } else sections.push(el("div", "card", missing()));

  if (r.insights.length) {
    sections.push(el("h2", "", "What stands out"), el("ul", "ins", ...r.insights.map((i) => el("li", `card ${i.tone}`, el("em", "", TONE[i.tone]), el("strong", "", i.title), el("span", "", i.text)))));
  }

  sections.push(el("h2", "", "Traffic"));
  if (r.daily) {
    const { current, previous } = r.daily;
    const shown = GROUPS.filter(([key]) => current.some((d) => d[key] > 0));
    const series = shown.map(([key, name]) => ({ name, color: `var(--${key})`, values: current.map((d) => d[key]) }));
    const labels = current.map((d) => dayName(d.day));
    const all = (d: Day) => d.search + d.social + d.other + d.direct;
    sections.push(card("Visits per day", `The dashed line is the ${r.range} days before: ${before}`,
      legend(shown.map(([key, name]) => [name, `var(--${key})`])),
      chart((box) => columns(box, labels, series, { before: previous.map(all), beforeName: `same day, ${r.range} days before`, title: "Visits per day" })),
      el("details", "", el("summary", "", "Show as a table"), table(["Day", ...shown.map(([, name]) => name), "Engaged"], current.map((d) => ({ cells: [dayName(d.day), ...shown.map(([key]) => num(d[key])), num(d.engaged)] }))))));
  } else sections.push(el("div", "card", missing()));

  const devices: Record<string, string> = { desktop: "Computer", mobile: "Phone", tablet: "Tablet" };
  sections.push(el("div", "grid2",
    card("Where visitors come from", "Starts: people who began making a game",
      r.sources ? table(["Source", "Visits", "Engaged", "Time", "Starts"], r.sources.map((s) => ({ size: s.sessions, cells: [s.name, num(s.sessions), share(s.engaged, s.sessions), time(s.seconds), s.starts == null ? "–" : num(s.starts)] }))) : missing()),
    card("Visits from AI assistants", "People who clicked a link in an answer. Google's AI answers count as google.",
      visits(r.ai?.map((a) => ({ ...a, label: a.name })), "Assistant")),
    card("First page of the visit", "", visits(r.landing?.map((l) => ({ ...l, label: pageLink(l.path) })), "Page")),
    card("Countries", "", visits(r.countries?.map((c) => ({ ...c, label: c.name })), "Country")),
    card("Devices", "", visits(r.devices?.map((d) => ({ ...d, label: devices[d.name] || d.name })), "Device")),
    el("div", "card span", el("h3", "", "When people visit"), el("p", "sub", `Darker means more visits. Times are in ${r.timeZone.replaceAll("_", " ")}.`), r.heat ? heatmap(r.heat) : missing()),
  ));

  sections.push(el("h2", "", "From visitor to order"));
  sections.push(el("div", "grid2",
    el("div", "card span", el("h3", "", "How far people get in the game creator"),
      el("p", "sub", "People at each step. \"That's enough\" skips the juicy questions, so Photos can be higher. The steps are measured since December 22, 2026."),
      r.funnel ? funnel(r.funnel) : missing(),
      r.funnel ? el("p", "sub", paidNote(r)) : null),
    exitOffer(r, before),
    card("What people did", `Number of people. Before: ${before}`,
      r.actions ? table(["Action", "People", "Before"], [...r.actions].sort((a, b) => b.users - a.users).map((a) => ({ size: a.users, cells: [a.label, num(a.users), num(a.before)] })), { Before: `${before}, the ${r.range} days before this period` }) : missing()),
    el("div", "card",
      el("h3", "", "Create buttons that work"), el("p", "sub", "Clicks by place on the site"),
      r.buttons ? table(["Button", "Clicks"], r.buttons.map((b) => ({ size: b.clicks, cells: [b.name, num(b.clicks)] }))) : missing(),
      Object.assign(el("h3", "", "Orders saved on the site"), { style: "margin-top:24px" }), el("p", "sub", "All traffic, since December 4, 2026"),
      r.orders ? table(["Status", "Orders"], [["Reached checkout", r.orders.started], ["Paid", r.orders.paid], ["Free (team)", r.orders.free], ["Payment to review", r.orders.review]].map(([name, n]) => ({ cells: [String(name), num(Number(n))] }))) : el("p", "empty", "The saved orders could not be read.")),
  ));

  sections.push(el("h2", "", "Content"));
  sections.push(el("div", "grid2",
    card("Most read pages", "Clicked: readers who pressed a Create button",
      r.pages ? table(["Page", "Readers", "Time", "Clicked"], r.pages.map((p) => ({ size: p.users, cells: [pageLink(p.path), num(p.users), time(p.seconds), p.clicks == null ? "–" : share(p.clicks, p.users)] }))) : missing()),
    card("Read, but nobody clicked Create", "At least 10 readers and 30 seconds each",
      r.quietPages ? table(["Page", "Readers", "Time"], r.quietPages.map((p) => ({ size: p.users, cells: [pageLink(p.path), num(p.users), time(p.seconds)] }))) : missing()),
  ));

  sections.push(el("h2", "", "Google search"));
  const s = r.search;
  if (!s || s.empty) sections.push(el("div", "card", s ? el("p", "empty", "Search Console has no data for this period.") : missing()));
  else {
    const labels = s.daily.map((d) => dayName(d.day));
    const link = (address: string) => pageLink(address.replace(/^https?:\/\/[^/]+/, "") || "/");
    const searchBefore = beforeDates(s.from, r.range);
    sections.push(
      el("p", "sub", `${dayName(s.from)} to ${dayName(s.to)}. Before: ${searchBefore}. Google reports search data two or three days late, so these dates are earlier than the rest of the page, and the traffic filter does not apply here.`),
      Object.assign(el("div", "card kpis",
        kpi("Clicks", num(s.current.clicks), delta(s.current.clicks, s.previous.clicks)),
        kpi("Times shown", num(s.current.impressions), delta(s.current.impressions, s.previous.impressions)),
        kpi("Average position", s.current.position.toFixed(1), delta(s.current.position, s.previous.position, true))), { style: "grid-template-columns:repeat(3,1fr);margin-top:12px" }),
      el("div", "grid2",
        card("Clicks per day", "", chart((box) => columns(box, labels, [{ name: "clicks", color: "var(--search)", values: s.daily.map((d) => d.clicks) }], { title: "Google clicks per day", height: 170 }))),
        card("Times shown per day", "", chart((box) => columns(box, labels, [{ name: "times shown", color: "var(--search)", values: s.daily.map((d) => d.impressions) }], { title: "Times shown in Google per day", height: 170 }))),
        card("Top searches", "", table(["Search", "Clicks", "Shown", "Position"], s.queries.map((q) => ({ size: q.clicks, cells: [q.name, num(q.clicks), num(q.impressions), q.position.toFixed(1)] })))),
        card("Close to the top", "Position 7 to 20: small improvements here bring visits", table(["Search", "Shown", "Position"], s.almost.map((q) => ({ size: q.impressions, cells: [q.name, num(q.impressions), q.position.toFixed(1)] })))),
        Object.assign(card("Top pages in Google", `Before: ${searchBefore}`, table(["Page", "Clicks", "Before", "Shown", "Position", "Before"], s.pages.map((p) => ({ size: p.clicks, cells: [link(p.name), num(p.clicks), num(p.clicksBefore), num(p.impressions), p.position.toFixed(1), p.positionBefore?.toFixed(1) ?? "new"] })), { Before: `${searchBefore}, the ${r.range} days before this period` })), { className: "card span" })),
    );
  }
  root.replaceChildren(...sections);
  redraw.forEach((paint) => paint());
}

/** The exit offer, from the pop-up to a paid order. People come from Google Analytics, orders from the site's own records. */
function exitOffer(r: Report, before: string) {
  const o = r.offer;
  if (!o) return null;
  const person = (id: string) => o.people?.find((s) => s.id === id);
  const [saw, took, closed] = [person("exit_offer_shown"), person("exit_offer_claim"), person("exit_offer_dismiss")];
  const rows: Step[] = [
    ...(saw && took ? [saw, took] : []),
    ...(o.orders ? [{ id: "offer_checkout", label: "Reached checkout", users: o.orders.started, before: 0 }, { id: "offer_paid", label: "Paid with it", users: o.orders.paid, before: 0 }] : []),
  ];
  const quiet = !rows.some((s) => s.users) && !closed?.users && !saw?.before && !took?.before;
  const state = el("span", o.on ? "state on" : "state", o.on ? "On" : "Off");
  const box = el("div", "card span", el("h3", "", "Exit offer ", state),
    el("p", "sub", `The pop-up for people about to leave${o.percent ? `, with ${o.percent}% off` : ""}. People who saw and took it follow the traffic filter. Orders come from the site's own records and count all traffic.`));
  if (!o.people && !o.orders) box.append(missing());
  else if (quiet) box.append(el("p", "empty", o.on ? "Nobody has seen the offer in this period." : "The offer is off on the live site, so there is nothing to count yet."));
  else {
    // people (by the traffic filter) and orders (all traffic) are different counts: no share between them
    box.append(funnel(rows, "offer_checkout"));
    if (saw && took && closed) box.append(el("p", "sub", `Closed it without taking it: ${num(closed.users)}. Before (${before}): ${num(saw.before)} saw it, ${num(took.before)} took it.`));
    if (!o.people) box.append(missing());
    box.append(Object.assign(el("h3", "", "Where the pop-up showed"), { style: "margin-top:24px" }), el("p", "sub", "People, by the traffic filter. Recorded since December 28, 2026."),
      o.places ? table(["Place", "Saw", "Took", "Closed"], o.places.map((p) => ({ size: p.saw, cells: [p.label, num(p.saw), num(p.took), num(p.closed)] }))) : missing());
  }
  return box;
}
/** The last step of the creator funnel is every buyer, at full price or with the exit offer. */
function paidNote(r: Report) {
  const paid = r.funnel?.find((s) => s.id === "purchase")?.users || 0;
  const withOffer = Math.min(paid, r.offer?.buyers?.users || 0);
  const all = '"Paid" counts everyone who bought, at full price or with the exit offer.';
  if (!paid || !r.offer?.buyers) return all;
  return `${all} Of ${num(paid)} ${paid === 1 ? "person" : "people"} who paid, ${num(withOffer)} used the offer and ${num(paid - withOffer)} paid full price.`;
}

/** `apart` names a step that is not a share of the one before it. */
function funnel(steps: Step[], apart = "") {
  const most = Math.max(1, ...steps.map((s) => s.users));
  return el("ol", "funnel", ...steps.map((s, i) => {
    const bar = el("i");
    bar.style.width = `${(s.users / most) * 100}%`;
    const prev = steps[i - 1]?.users;
    const track = el("span", "track", bar);
    track.setAttribute("aria-hidden", "true");
    return el("li", "", el("span", "", s.label), track, el("b", "", num(s.users)), el("span", "sub", i && prev && s.users <= prev && s.id !== apart ? `${share(s.users, prev)} of step before` : ""));
  }));
}
function heatmap(heat: number[][]) {
  const most = Math.max(1, ...heat.flat());
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
  const box = el("div", "heat");
  names.forEach((name, d) => {
    box.append(el("span", "", name));
    heat[d].forEach((n, h) => {
      const cell = el("i");
      cell.style.setProperty("--a", String(n ? 0.15 + 0.85 * (n / most) : 0));
      hint(cell, `${name}, ${hour(h)}`, [[num(n), n === 1 ? "visit" : "visits"]]);
      box.append(cell);
    });
  });
  box.append(el("span"));
  for (let h = 0; h < 24; h++) box.append(el("span", "", h % 6 ? "" : String(h)));
  let best = [0, 0];
  heat.forEach((row, d) => row.forEach((n, h) => { if (n > heat[best[0]][best[1]]) best = [d, h]; }));
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", `Visits by day and hour. Busiest: ${names[best[0]]}, ${hour(best[1])}, ${num(most)} visits.`);
  return box;
}

function drawLive(l: Live) {
  $("[data-now]").textContent = l.now == null ? "–" : num(l.now);
  $("[data-today]").textContent = l.today ? `Today so far: ${num(l.today.sessions)} ${l.today.sessions === 1 ? "visit" : "visits"}, ${num(l.today.engaged)} engaged` : "";
  const minutes = $("[data-minutes]");
  if (l.minutes) columns(minutes, l.minutes.map((_, i) => (i === 29 ? "now" : `-${29 - i}m`)), [{ name: "people", color: "var(--live)", values: l.minutes }], { height: 120, title: "People per minute, last 30 minutes", every: 29 });
  else minutes.replaceChildren(missing());
  const list = (rows: { name: string; users: number }[] | null) => (rows ? (rows.length ? table(["", "People"], rows.map((r) => ({ size: r.users, cells: [r.name.replace(/ \| Tadam!?$/, "") || "(no title)", num(r.users)] }))) : el("p", "empty", "Nobody at the moment.")) : missing());
  $("[data-live-pages]").replaceChildren(list(l.pages));
  $("[data-live-more]").replaceChildren(list(l.countries), l.actions?.length ? table(["Action", "Times"], l.actions.map((a) => ({ cells: [a.name, num(a.count)] }))) : "");
}

// ---------- loading ----------
const pick = { range: "28", segment: "people" };
try {
  const saved = JSON.parse(localStorage.getItem("tadam-analytics-view") || "{}");
  if (["7", "28", "90"].includes(saved.range)) pick.range = saved.range;
  if (["people", "search", "social", "all"].includes(saved.segment)) pick.segment = saved.segment;
} catch { /* the defaults */ }
let liveLoaded = 0;
let reportLoaded = 0;
let asked = 0;
let liveData: Live | null = null;

class Refused extends Error {}
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`/api/analytics/${path}`, { credentials: "same-origin", cache: "no-store" });
  if (res.ok) return res.json();
  const { error = "" } = await res.json().catch(() => ({}));
  if (res.status === 401) gate();
  throw new Refused(error);
}
function notice(text: string) {
  const n = $("[data-notice]");
  n.textContent = text;
  n.hidden = !text;
}
const PROBLEMS: Record<string, string> = {
  "not-connected": "The dashboard is not connected to Google yet. The steps are in docs/analytics.md.",
  "not-configured": "The dashboard has no password set in Netlify yet. The steps are in docs/analytics.md.",
};
function failed(error: unknown) {
  const code = error instanceof Refused ? error.message : "";
  if (code === "signed-out") return;
  notice(PROBLEMS[code] || "The numbers could not be loaded. They are tried again automatically.");
}
async function loadLive() {
  liveLoaded = Date.now();
  try {
    liveData = await get<Live>("live");
    drawLive(liveData);
  } catch (error) {
    failed(error);
  }
}
async function loadReport() {
  reportLoaded = Date.now();
  const mine = ++asked;
  const box = $("[data-report]");
  box.setAttribute("aria-busy", "true");
  try {
    const next = await get<Report>(`data?range=${pick.range}&segment=${pick.segment}`);
    if (mine !== asked) return; // another filter was picked meanwhile
    report = next;
    draw(next);
    notice(next.stale ? "Google did not answer just now, so these are the last saved numbers." : next.failed.length ? "Some parts could not be loaded from Google. They are tried again automatically." : "");
    fresh();
  } catch (error) {
    if (mine === asked) failed(error);
  } finally {
    if (mine === asked) box.removeAttribute("aria-busy");
  }
}
function fresh() {
  if (!report) return;
  const m = Math.floor((Date.now() - Date.parse(report.builtAt)) / 60_000);
  $("[data-fresh]").textContent = m < 1 ? "Updated just now" : m < 60 ? `Updated ${m} min ago` : `Updated ${new Date(report.builtAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`;
}
const signedIn = () => !$("[data-app]").hidden;
/** Runs while the tab is visible; coming back to the tab catches up at once. */
function tick() {
  if (document.hidden || !signedIn()) return;
  if (Date.now() - liveLoaded >= LIVE_EVERY) void loadLive();
  if (Date.now() - reportLoaded >= REPORT_EVERY) void loadReport();
  fresh();
}
setInterval(tick, 5000);
document.addEventListener("visibilitychange", tick);

function marks() {
  for (const [box, value] of [["[data-ranges]", pick.range], ["[data-segments]", pick.segment]]) {
    $(box).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
  }
}
function filter(box: string, key: "range" | "segment") {
  $(box).addEventListener("click", (e) => {
    const value = (e.target as HTMLElement).closest("button")?.dataset.value;
    if (!value || value === pick[key]) return;
    pick[key] = value;
    try { localStorage.setItem("tadam-analytics-view", JSON.stringify(pick)); } catch { /* not kept */ }
    marks();
    void loadReport();
  });
}
filter("[data-ranges]", "range");
filter("[data-segments]", "segment");
$("[data-refresh]").addEventListener("click", () => { void loadLive(); void loadReport(); });

function gate() {
  $("[data-app]").hidden = true;
  $("[data-gate]").hidden = false;
  $("#password").focus();
}
/** Nothing shows until the server says whether this browser is signed in. */
async function start() {
  const res = await fetch("/api/analytics/live", { credentials: "same-origin", cache: "no-store" }).catch(() => null);
  if (res?.status === 401) gate();
  else enter();
}
function enter() {
  $("[data-gate]").hidden = true;
  $("[data-app]").hidden = false;
  marks();
  void loadLive();
  void loadReport();
}
const show = $<HTMLInputElement>("[data-show-password]");
const showPassword = () => { $<HTMLInputElement>("#password").type = show.checked ? "text" : "password"; };
show.addEventListener("change", showPassword);
$<HTMLFormElement>("[data-login]").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>("#password");
  const button = $<HTMLButtonElement>("[data-login] button");
  const message = $("[data-login-error]");
  message.textContent = "";
  button.disabled = true;
  try {
    const res = await fetch("/api/analytics/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: input.value }) });
    if (res.ok) {
      input.value = "";
      show.checked = false;
      showPassword();
      enter();
    } else {
      message.textContent = res.status === 429 ? "Too many attempts. Try again in an hour." : res.status === 401 ? "Wrong password." : "Sign-in is not working right now.";
      input.select();
    }
  } catch {
    message.textContent = "No connection. Try again.";
  } finally {
    button.disabled = false;
  }
});
$("[data-logout]").addEventListener("click", async () => {
  await fetch("/api/analytics/logout", { method: "POST" }).catch(() => null);
  report = null;
  $("[data-report]").replaceChildren();
  gate();
});

let resizing = 0;
addEventListener("resize", () => {
  clearTimeout(resizing);
  resizing = window.setTimeout(() => {
    redraw.forEach((paint) => paint());
    if (liveData && signedIn()) drawLive(liveData);
  }, 150);
});
void start();
