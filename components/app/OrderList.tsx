"use client";

// A list of orders, soonest delivery first: a table on wide screens, rows to tap on a phone.
// The overview, the order queue, the sent list and the channel screens all show it, each with its own slice.
import { Fragment, useState } from "react";
import { now, todayIs } from "@/lib/app/clock";
import type { Order, Source } from "@/lib/app/data";
import {
  SOURCE_ORDER,
  byDelivery,
  cameAt,
  cameOn,
  copyText,
  fill,
  matchedTenths,
  needsYou,
  orderMatches,
  statusOf,
  when,
} from "@/lib/app/logic";
import { Empty, ListSearch, Pager, Steady, ViewLink, still, useApp, usePages } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { useModal } from "@/components/app/OrderDrawer";
import Picker, { Menu } from "@/components/app/Picker";
import { SourceTile, StatusBadge, sourceName, sourceOf } from "@/components/app/parts";

type Filter = "all" | "review" | "ready" | "sent";
/** The orders a list can be put in. "delivery" is the usual one; sent orders are newest sent first unless one is chosen. */
const SORTS = ["delivery", "attention", "waiting", "newest", "customer", "lines"] as const;
type Sort = (typeof SORTS)[number];
const came = (o: Order) => `${cameOn(o)}T${o.received}`;
const RANK: Record<string, number> = { missing: 0, review: 1, ready: 2, sent: 3, discarded: 4 };

export default function OrderList({
  title,
  perPage,
  tabs,
  only,
  caughtUp = false,
  inAddress = false,
  more = false,
  from,
  newest = false,
}: {
  title: string;
  perPage: number;
  /** The filters to offer, in order. None: the list has no filter. */
  tabs?: Filter[];
  /** The slice of orders this list is about, such as the sent ones or those from one channel. */
  only?: (o: Order) => boolean;
  /** For the list of work still to do: when it empties, say the day's work is done. */
  caughtUp?: boolean;
  /** Keep the chosen filter in the address (/app?view=queue&filter=review), so a link can ask for it and the
   * trail at the top can name it. For the list that is a screen of its own, not the one on the overview. */
  inAddress?: boolean;
  /** Offer the channel and delivery-day filters as well. They live in the address, like the status. */
  more?: boolean;
  /** The orders to list, when they are not today's: the overview shows other dates too. */
  from?: Order[];
  /** Put the newest first unless a person chooses otherwise: for a list that spans more than a day. */
  newest?: boolean;
}) {
  const { lang, t, orders, count, query, setQuery, open, openCustomer, sendOne, say, param, setParam } =
    useApp();
  const { history } = useApp();
  const [held, setHeld] = useState<Filter>("all");
  const asked = param("filter") as Filter | null;
  const filter = inAddress ? (asked && tabs?.includes(asked) ? asked : "all") : held;
  const setFilter = (f: Filter) => (inAddress ? setParam("filter", f === "all" ? null : f) : setHeld(f));

  const base = [...(from ?? orders)].sort(byDelivery).filter(only ?? (() => true));
  // The two extra filters. Each one's choices are counted with the other applied, so a count is what you get.
  // Delivery days run in date order and are named by how soon they are. An order not yet sent whose delivery
  // has passed is not a day's work like the rest: those are gathered under "Overdue", first.
  const nowIs = now();
  const late = (o: Order) => !o.sent && !o.discarded && o.delivery < nowIs;
  const lateCount = more ? base.filter(late).length : 0;
  const due = (o: Order) => !more || !late(o);
  const days = [...new Set(base.filter(due).map((o) => o.delivery.slice(0, 10)))].sort();
  const tomorrow = new Date(Date.parse(`${todayIs()}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const askedChannel = more ? (param("channel") as Source | null) : null;
  const channel = askedChannel && SOURCE_ORDER.includes(askedChannel) ? askedChannel : null;
  const askedDay = more ? param("day") : null;
  const day =
    askedDay && (days.includes(askedDay) || (askedDay === "overdue" && lateCount > 0)) ? askedDay : null;
  // Who brought an order in: the people named on the orders in this list.
  const people = [...new Set(base.flatMap((o) => (o.by ? [o.by] : [])))].sort((a, b) =>
    a.localeCompare(b, lang),
  );
  const askedBy = more ? param("by") : null;
  const person = askedBy && people.includes(askedBy) ? askedBy : null;
  const byPerson = (o: Order) => !person || o.by === person;
  const inSource = (o: Order) => !channel || o.source === channel;
  const inChannel = (o: Order) => inSource(o) && byPerson(o);
  const onDay = (o: Order) => !day || (day === "overdue" ? late(o) : due(o) && o.delivery.startsWith(day));
  const clearMore = () => {
    setParam("channel", null);
    setParam("day", null);
    setParam("by", null);
  };
  // Every count on show is what you would get: each filter's choices are counted with all the others applied,
  // the search included.
  const found = (o: Order) => orderMatches(o, query);
  const inTab = (o: Order) =>
    filter === "all" || (filter === "review" ? needsYou(o) : statusOf(o) === filter);
  const narrowed = Boolean(channel || day || person || query.trim() || filter !== "all");
  const clearAll = () => {
    setQuery("");
    setFilter("all");
    clearMore();
  };
  const dayName = (iso: string) => {
    if (iso === "overdue") return t("Overdue");
    const w = when(iso, lang);
    const date = `${w.weekday} ${w.day} ${w.month}`;
    return iso === todayIs()
      ? `${t("Today")} · ${date}`
      : iso === tomorrow
        ? `${t("Tomorrow")} · ${date}`
        : date;
  };
  const mine = base.filter(inChannel).filter(onDay);
  const counted = mine.filter(found);
  const tally: Record<Filter, number> = {
    all: counted.length,
    review: counted.filter(needsYou).length,
    ready: counted.filter((o) => statusOf(o) === "ready").length,
    sent: counted.filter((o) => o.sent).length,
  };
  // The order of the list. The queue lets a person choose; it is kept in the address like the filters.
  const askedSort = more ? (param("sort") as Sort | null) : null;
  const chosenSort = askedSort && SORTS.includes(askedSort) ? askedSort : null;
  const sort: Sort | "sent" = chosenSort ?? (filter === "sent" ? "sent" : newest ? "newest" : "delivery");
  // Sent orders in sent order show when they were sent, not when they are due.
  const bySent = sort === "sent";
  const stamp = (o: Order) => (bySent && o.sentAt ? o.sentAt : o.delivery);
  const ordered: Record<Sort | "sent", (a: Order, b: Order) => number> = {
    delivery: byDelivery,
    sent: (a, b) => (b.sentAt ?? "").localeCompare(a.sentAt ?? "") || byDelivery(a, b),
    attention: (a, b) => RANK[statusOf(a)] - RANK[statusOf(b)] || byDelivery(a, b),
    waiting: (a, b) => came(a).localeCompare(came(b)) || byDelivery(a, b),
    newest: (a, b) => came(b).localeCompare(came(a)) || byDelivery(a, b),
    customer: (a, b) => a.customer.name[lang].localeCompare(b.customer.name[lang], lang) || byDelivery(a, b),
    lines: (a, b) => b.lines.length - a.lines.length || byDelivery(a, b),
  };
  const sortName: Record<Sort | "sent", string> = {
    delivery: t("Delivery, soonest first"),
    sent: t("Sent, newest first"),
    attention: t("Needs attention first"),
    waiting: t("Waiting longest first"),
    newest: t("Newest first"),
    customer: t("Customer A–Z"),
    lines: t("Most lines first"),
  };
  const q = query.trim().toLocaleLowerCase(lang);
  const listed = counted.filter(inTab).sort(ordered[sort]);
  // The choices of each filter with what choosing it would give. The dropdowns on a wide screen and the one
  // "Filter" sheet on a phone are made from the same lists.
  const tabbed = (o: Order) => inTab(o) && found(o);
  const others = (o: Order) => tabbed(o) && byPerson(o);
  const personChoices = [
    { value: "", name: t("Anyone"), meta: String(base.filter(inSource).filter(onDay).filter(tabbed).length) },
    ...people.map((name) => ({
      value: name,
      name,
      meta: String(
        base
          .filter(inSource)
          .filter(onDay)
          .filter(tabbed)
          .filter((o) => o.by === name).length,
      ),
    })),
  ];
  const channelChoices = [
    { value: "", name: t("All channels"), meta: String(base.filter(onDay).filter(others).length) },
    ...SOURCE_ORDER.filter((s) => base.some((o) => o.source === s)).map((s) => ({
      value: s as string,
      name: sourceName(s, t),
      meta: String(
        base
          .filter(onDay)
          .filter(others)
          .filter((o) => o.source === s).length,
      ),
    })),
  ];
  const dayChoices = [
    { value: "", name: t("Any delivery day"), meta: String(base.filter(inChannel).filter(others).length) },
    ...(lateCount > 0
      ? [
          {
            value: "overdue",
            name: t("Overdue"),
            lead: <i className="oi-dot is-missing" aria-hidden="true" />,
            meta: String(base.filter(inChannel).filter(others).filter(late).length),
          },
        ]
      : []),
    ...days.map((d) => ({
      value: d,
      name: dayName(d),
      meta: String(
        base
          .filter(inChannel)
          .filter(others)
          .filter((o) => due(o) && o.delivery.startsWith(d)).length,
      ),
    })),
  ];
  const sortChoices = SORTS.map((v) => ({ value: v as string, name: sortName[v] }));
  const filtersOn = (channel ? 1 : 0) + (day ? 1 : 0) + (person ? 1 : 0);
  const [sheet, setSheet] = useState(false);
  const sheetModal = useModal(sheet, () => setSheet(false));
  // Day headings: with every day on show and the list in delivery order, each day's orders sit under its name.
  const headed = more && sort === "delivery" && !day;
  const groupOf = (o: Order) => (late(o) ? "overdue" : o.delivery.slice(0, 10));
  const groupSize = (g: string) => listed.filter((o) => groupOf(o) === g).length;
  const startsGroup = (i: number) => headed && (i === 0 || groupOf(rows[i]) !== groupOf(rows[i - 1]));
  const { rows, at, pages, setPage } = usePages(
    listed,
    perPage,
    `${filter}/${channel}/${day}/${person}/${sort}/${q}`,
  );
  const linesText = (n: number) => fill(t(n === 1 ? "{n} line" : "{n} lines"), { n });
  const ordersText = (n: number) => fill(t(n === 1 ? "{n} order" : "{n} orders"), { n });

  return (
    <section className="oi-card oi-queue" aria-label={title}>
      <div className="oi-queue-head">
        <div>
          <h2>{title}</h2>
          {base.length > 0 && (
            <>
              <span className="oi-sub is-wide oi-num">
                {fill(t("{sort} · showing {a} of {b}"), {
                  sort: sortName[sort],
                  a: rows.length,
                  b: listed.length,
                })}
              </span>
              <span className="oi-sub oi-only-phone oi-num">
                {fill(t("{a} of {b}"), { a: rows.length, b: listed.length })}
              </span>
            </>
          )}
        </div>
        {base.length > 0 && (
          <div className="oi-queue-tools">
            {tabs && (
              <div className="oi-tray oi-tabs" role="group" aria-label={t("Status")}>
                {(
                  [
                    ["all", t("All")],
                    ["review", t("Review")],
                    ["ready", t("Ready", "filter")],
                    ["sent", t("Sent", "filter")],
                  ] as [Filter, string][]
                )
                  .filter(([f]) => tabs.includes(f))
                  .map(([f, name]) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={filter === f}
                      onClick={(e) => still(e.currentTarget, () => setFilter(f))}
                    >
                      {name}
                      <span className="oi-num">{tally[f]}</span>
                    </button>
                  ))}
              </div>
            )}
            <div className="oi-searchrow">
              <ListSearch label={t("Search orders")} />
              {more && (
                <button
                  type="button"
                  className={filtersOn ? "oi-btn oi-filterbtn is-on" : "oi-btn oi-filterbtn"}
                  aria-haspopup="dialog"
                  onClick={() => setSheet(true)}
                >
                  <Icon name="sliders" size={15} />
                  {t("Filter")}
                  {filtersOn > 0 && <span className="oi-count oi-num">{filtersOn}</span>}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {/* On a phone the filters that are on show as chips, each taken off with a tap. */}
      {more && base.length > 0 && (filtersOn > 0 || chosenSort) && (
        <div className="oi-chips">
          {channel && (
            <button type="button" className="oi-chip" onClick={() => setParam("channel", null)}>
              {sourceName(channel, t)}
              <Icon name="close" size={11} stroke={2.4} />
              <span className="oi-sr">{t("Remove filter")}</span>
            </button>
          )}
          {person && (
            <button type="button" className="oi-chip" onClick={() => setParam("by", null)}>
              {person}
              <Icon name="close" size={11} stroke={2.4} />
              <span className="oi-sr">{t("Remove filter")}</span>
            </button>
          )}
          {day && (
            <button type="button" className="oi-chip" onClick={() => setParam("day", null)}>
              {dayName(day)}
              <Icon name="close" size={11} stroke={2.4} />
              <span className="oi-sr">{t("Remove filter")}</span>
            </button>
          )}
          {chosenSort && chosenSort !== "delivery" && (
            <button type="button" className="oi-chip is-sort" onClick={() => setSheet(true)}>
              {sortName[chosenSort]}
            </button>
          )}
        </div>
      )}
      {more && (
        <dialog
          className="oi-dialog is-narrow oi-filtersheet"
          aria-labelledby="oi-filter-title"
          {...sheetModal}
        >
          <header className="oi-sheet-head">
            <div>
              <h2 id="oi-filter-title">{t("Filter and sort")}</h2>
            </div>
            <button
              type="button"
              className="oi-iconbtn is-28"
              aria-label={t("Close")}
              onClick={() => setSheet(false)}
            >
              <Icon name="close" />
            </button>
          </header>
          <div className="oi-sheet-body">
            {(
              [
                [t("Channel"), channelChoices, channel ?? "", (v: string) => setParam("channel", v || null)],
                [t("Delivery day"), dayChoices, day ?? "", (v: string) => setParam("day", v || null)],
                ...(people.length > 0
                  ? ([
                      [
                        t("Created by"),
                        personChoices,
                        person ?? "",
                        (v: string) => setParam("by", v || null),
                      ],
                    ] as const)
                  : []),
                [
                  t("Sort by"),
                  sortChoices,
                  chosenSort ?? "delivery",
                  (v: string) => setParam("sort", v === "delivery" ? null : v),
                ],
              ] as [
                string,
                { value: string; name: string; meta?: string; lead?: React.ReactNode }[],
                string,
                (v: string) => void,
              ][]
            ).map(([name, choices, value, set]) => (
              <div key={name} className="oi-optgroup" role="group" aria-label={name}>
                <span className="oi-optlabel">{name}</span>
                <div className="oi-opts">
                  {choices.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      className="oi-opt"
                      aria-pressed={c.value === value}
                      onClick={() => set(c.value)}
                    >
                      {c.lead}
                      {c.name}
                      {c.meta !== undefined && <span className="oi-num">{c.meta}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <footer className="oi-sheet-foot">
            <button
              type="button"
              className="oi-btn is-quiet"
              disabled={!narrowed && !chosenSort}
              onClick={() => {
                clearAll();
                setParam("sort", null);
              }}
            >
              {t("Clear all")}
            </button>
            <button type="button" className="oi-btn is-primary" onClick={() => setSheet(false)}>
              {fill(t(listed.length === 1 ? "Show {n} order" : "Show {n} orders"), { n: listed.length })}
            </button>
          </footer>
        </dialog>
      )}

      {more && base.length > 0 && (
        <div className="oi-filters is-desk" role="group" aria-label={t("Filters")}>
          <Picker
            label={t("Channel")}
            value={channel ?? ""}
            on={channel !== null}
            onChange={(v) => setParam("channel", v || null)}
            choices={channelChoices}
          />
          <Picker
            label={t("Delivery day")}
            value={day ?? ""}
            on={day !== null}
            onChange={(v) => setParam("day", v || null)}
            choices={dayChoices}
          />
          {people.length > 0 && (
            <Picker
              label={t("Created by")}
              value={person ?? ""}
              on={person !== null}
              onChange={(v) => setParam("by", v || null)}
              choices={personChoices}
            />
          )}
          <Picker
            label={t("Sort")}
            value={chosenSort ?? "delivery"}
            on={chosenSort !== null && chosenSort !== "delivery"}
            onChange={(v) => setParam("sort", v === "delivery" ? null : v)}
            heading={t("Sort by")}
            choices={sortChoices}
          />
          {narrowed && (
            <button type="button" className="oi-btn is-quiet is-small" onClick={clearAll}>
              {t("Clear filters")}
            </button>
          )}
        </div>
      )}

      <Steady of={`${perPage}/${mine.length}`}>
        {base.length === 0 && caughtUp && orders.length + history.length > 0 ? (
          <Empty icon="check" title={t("All caught up")} note={t("Every order for today is in SoftOne.")}>
            <ViewLink to="sent" className="oi-btn">
              {t("See sent orders")}
            </ViewLink>
          </Empty>
        ) : base.length === 0 ? (
          <Empty
            icon="inbox"
            title={t("No orders yet")}
            note={t("Orders you forward will appear here, soonest delivery first.")}
          />
        ) : rows.length === 0 ? (
          <Empty title={t("No orders match")} note={t("Try another filter or clear the search.")}>
            <button type="button" className="oi-btn" onClick={clearAll}>
              {t("Clear")}
            </button>
          </Empty>
        ) : (
          <>
            <div className="oi-tablewrap">
              <table className="oi-tb">
                <thead>
                  <tr>
                    <th scope="col" className="oi-c1">
                      {t("Customer")}
                    </th>
                    <th scope="col" className="oi-c2">
                      {bySent ? t("Sent", "column") : t("Delivery")}
                    </th>
                    <th scope="col" className="oi-c3">
                      <span className="oi-long">{t("Lines matched")}</span>
                      <span className="oi-short">{t("Lines")}</span>
                    </th>
                    <th scope="col" className="oi-c4">
                      {t("Status")}
                    </th>
                    <th scope="col" className="oi-c5">
                      <span className="oi-sr">{t("More actions")}</span>
                    </th>
                  </tr>
                </thead>
                {/* The key replays the rows' entrance when the page or the filter changes. */}
                <tbody key={`${filter}/${channel}/${day}/${at}`}>
                  {rows.map((o, i) => {
                    const w = when(stamp(o), lang);
                    const tenths = matchedTenths(o);
                    return (
                      <Fragment key={o.id}>
                        {startsGroup(i) && (
                          <tr className="oi-dayrow">
                            <th colSpan={5} scope="colgroup">
                              <span className={groupOf(o) === "overdue" ? "is-late" : undefined}>
                                {dayName(groupOf(o))}
                              </span>
                              <span className="oi-sub oi-num">{ordersText(groupSize(groupOf(o)))}</span>
                            </th>
                          </tr>
                        )}
                        <tr style={{ ["--i" as string]: i }} onClick={() => open(o.id)}>
                          <td>
                            <div className="oi-who">
                              <SourceTile source={o.source} />
                              <span>
                                {/* The name is the row's button, so the row opens from the keyboard too. */}
                                <button type="button" className="oi-open oi-clip">
                                  {o.customer.name[lang]}
                                </button>
                                <span className="oi-sub oi-num">
                                  {sourceOf(o, t)} · {cameAt(o, lang)}
                                  {o.by ? ` · ${o.by}` : ""}
                                </span>
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={late(o) ? "oi-when oi-num is-late" : "oi-when oi-num"}>
                              <Icon name={bySent ? "up" : "calendar"} size={12} />
                              <span>
                                <span className="oi-weekday">{w.weekday} </span>
                                {w.day} {w.month} · {w.time}
                              </span>
                            </span>
                          </td>
                          <td>
                            <div className="oi-match">
                              <span className="oi-num">{o.lines.length}</span>
                              <span
                                className={`oi-seg is-${statusOf(o)}`}
                                role="img"
                                aria-label={`${tenths} / 10`}
                              >
                                {Array.from({ length: 10 }, (_, k) => (
                                  <i key={k} className={k < tenths ? "on" : undefined} />
                                ))}
                              </span>
                            </div>
                          </td>
                          <td>
                            <StatusBadge status={statusOf(o)} t={t} wording="auto" />
                          </td>
                          <td className="oi-c5">
                            <div className="oi-end">
                              <Menu
                                label={t("More actions")}
                                className="oi-iconbtn is-26"
                                onClick={(e) => e.stopPropagation()}
                                actions={[
                                  { name: t("Open order"), run: () => open(o.id) },
                                  ...(statusOf(o) === "ready"
                                    ? [{ name: t("Approve and send"), run: () => sendOne(o.id) }]
                                    : []),
                                  {
                                    name: t("See this customer’s orders"),
                                    run: () => openCustomer(o.customer.code),
                                  },
                                  {
                                    name: t("Copy order number"),
                                    run: () => {
                                      copyText(o.id).then((ok) =>
                                        say(ok ? fill(t("{id} copied"), { id: o.id }) : o.id),
                                      );
                                    },
                                  },
                                ]}
                              >
                                <Icon name="dots" />
                              </Menu>
                            </div>
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="oi-rows">
              {rows.map((o, i) => {
                const w = when(stamp(o), lang);
                return (
                  <li key={o.id}>
                    {startsGroup(i) && (
                      <div className="oi-dayhead">
                        <b className={groupOf(o) === "overdue" ? "is-late" : undefined}>
                          {dayName(groupOf(o))}
                        </b>
                        <span className="oi-sub oi-num">{ordersText(groupSize(groupOf(o)))}</span>
                      </div>
                    )}
                    <button type="button" className="oi-row" onClick={() => open(o.id)}>
                      <SourceTile source={o.source} large />
                      <span>
                        <b className="oi-clip">{o.customer.name[lang]}</b>
                        <span className="oi-sub oi-num">
                          {sourceOf(o, t)} · {linesText(o.lines.length)}
                          {o.by ? ` · ${o.by}` : ""}
                          {/* An order from an earlier day says so: it is here because it is still open. */}
                          {o.day && o.day !== todayIs()
                            ? ` · ${cameAt(o, lang).replace(/\s\d{1,2}:\d{2}$/, "")}`
                            : ""}
                        </span>
                      </span>
                      <span>
                        <StatusBadge status={statusOf(o)} t={t} />
                        <span className={late(o) ? "oi-sub oi-num is-late" : "oi-sub oi-num"}>
                          {bySent && <Icon name="up" size={11} />}
                          {w.day} {w.month} · {w.time}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Steady>

      {mine.length > 0 && (
        <div className="oi-queue-foot">
          <span className="oi-sub oi-num">
            <span className="oi-foot-wide">
              {from
                ? fill(t("{a} of {b} orders"), { a: rows.length, b: listed.length })
                : fill(t("{a} of {b} orders · {c} sent today"), {
                    a: rows.length,
                    b: listed.length,
                    c: count.sent,
                  })}
            </span>
            <span className="oi-only-phone">
              {from
                ? fill(t("{a} of {b}"), { a: rows.length, b: listed.length })
                : fill(t("{c} sent today"), { c: count.sent })}
            </span>
          </span>
          <Pager at={at} pages={pages} setPage={setPage} />
        </div>
      )}
    </section>
  );
}
