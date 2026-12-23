"use client";

// A list of orders, soonest delivery first: a table on wide screens, rows to tap on a phone.
// The overview, the order queue, the sent list and the channel screens all show it, each with its own slice.
import { useState } from "react";
import type { Order, Source } from "@/lib/app/data";
import { SOURCE_ORDER, byDelivery, fill, matchedTenths, needsYou, statusOf, when } from "@/lib/app/logic";
import { Empty, ListSearch, Pager, ViewLink, useApp, usePages } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { SourceTile, StatusBadge, sourceName } from "@/components/app/parts";

type Filter = "all" | "review" | "ready" | "sent";

export default function OrderList({
  title,
  perPage,
  tabs,
  only,
  caughtUp = false,
  inAddress = false,
  more = false,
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
}) {
  const { lang, t, orders, count, query, setQuery, open, soon, param, setParam } = useApp();
  const [held, setHeld] = useState<Filter>("all");
  const asked = param("filter") as Filter | null;
  const filter = inAddress ? (asked && tabs?.includes(asked) ? asked : "all") : held;
  const setFilter = (f: Filter) => (inAddress ? setParam("filter", f === "all" ? null : f) : setHeld(f));

  const base = [...orders].sort(byDelivery).filter(only ?? (() => true));
  // The two extra filters. Each one's choices are counted with the other applied, so a count is what you get.
  const days = [...new Set(base.map((o) => o.delivery.slice(0, 10)))].sort();
  const askedChannel = more ? (param("channel") as Source | null) : null;
  const channel = askedChannel && SOURCE_ORDER.includes(askedChannel) ? askedChannel : null;
  const askedDay = more ? param("day") : null;
  const day = askedDay && days.includes(askedDay) ? askedDay : null;
  const inChannel = (o: Order) => !channel || o.source === channel;
  const onDay = (o: Order) => !day || o.delivery.startsWith(day);
  const clearMore = () => {
    setParam("channel", null);
    setParam("day", null);
  };
  const dayName = (iso: string) => {
    const w = when(iso, lang);
    return `${w.weekday} ${w.day} ${w.month}`;
  };
  const mine = base.filter(inChannel).filter(onDay);
  const tally: Record<Filter, number> = {
    all: mine.length,
    review: mine.filter(needsYou).length,
    ready: mine.filter((o) => statusOf(o) === "ready").length,
    sent: mine.filter((o) => o.sent).length,
  };
  const q = query.trim().toLocaleLowerCase(lang);
  const listed = mine
    .filter((o) => filter === "all" || (filter === "review" ? needsYou(o) : statusOf(o) === filter))
    .filter(
      (o) =>
        !q || o.customer.name[lang].toLocaleLowerCase(lang).includes(q) || o.id.toLowerCase().includes(q),
    );
  const { rows, at, pages, setPage } = usePages(listed, perPage, `${filter}/${channel}/${day}/${q}`);
  const linesText = (n: number) => fill(t(n === 1 ? "{n} line" : "{n} lines"), { n });

  return (
    <section className="oi-card oi-queue" aria-label={title}>
      <div className="oi-queue-head">
        <div>
          <h2>{title}</h2>
          {base.length > 0 && (
            <>
              <span className="oi-sub is-wide oi-num">
                {fill(t("By delivery time · showing {a} of {b}"), { a: rows.length, b: listed.length })}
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
                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                      {name}
                      <span className="oi-num">{tally[f]}</span>
                    </button>
                  ))}
              </div>
            )}
            <ListSearch label={t("Search orders")} />
          </div>
        )}
      </div>

      {more && base.length > 0 && (
        <div className="oi-filters" role="group" aria-label={t("Filters")}>
          <label className={`oi-field oi-pick${channel ? " is-on" : ""}`}>
            <span className="oi-sr">{t("Channel")}</span>
            <select value={channel ?? ""} onChange={(e) => setParam("channel", e.target.value || null)}>
              <option value="">{t("All channels")}</option>
              {SOURCE_ORDER.filter((s) => base.some((o) => o.source === s)).map((s) => (
                <option key={s} value={s}>
                  {sourceName(s, t)} ({base.filter(onDay).filter((o) => o.source === s).length})
                </option>
              ))}
            </select>
            <Icon name="down" size={13} stroke={2.2} />
          </label>
          <label className={`oi-field oi-pick${day ? " is-on" : ""}`}>
            <span className="oi-sr">{t("Delivery day")}</span>
            <select value={day ?? ""} onChange={(e) => setParam("day", e.target.value || null)}>
              <option value="">{t("Any delivery day")}</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {dayName(d)} ({base.filter(inChannel).filter((o) => o.delivery.startsWith(d)).length})
                </option>
              ))}
            </select>
            <Icon name="down" size={13} stroke={2.2} />
          </label>
          {(channel || day) && (
            <button type="button" className="oi-btn is-quiet is-small" onClick={clearMore}>
              {t("Clear filters")}
            </button>
          )}
        </div>
      )}

      {base.length === 0 && caughtUp && orders.length > 0 ? (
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
          <button
            type="button"
            className="oi-btn"
            onClick={() => {
              setQuery("");
              setFilter("all");
              clearMore();
            }}
          >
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
                    {t("Delivery")}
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
                  const w = when(o.delivery, lang);
                  const tenths = matchedTenths(o);
                  return (
                    <tr key={o.id} style={{ ["--i" as string]: i }} onClick={() => open(o.id)}>
                      <td>
                        <div className="oi-who">
                          <SourceTile source={o.source} />
                          <span>
                            {/* The name is the row's button, so the row opens from the keyboard too. */}
                            <button type="button" className="oi-open oi-clip">
                              {o.customer.name[lang]}
                            </button>
                            <span className="oi-sub oi-num">
                              {sourceName(o.source, t)} · {o.received}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="oi-when oi-num">
                          <Icon name="calendar" size={12} />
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
                          <button
                            type="button"
                            className="oi-iconbtn is-26"
                            aria-label={t("More actions")}
                            onClick={(e) => {
                              e.stopPropagation();
                              soon();
                            }}
                          >
                            <Icon name="dots" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="oi-rows">
            {rows.map((o) => {
              const w = when(o.delivery, lang);
              return (
                <li key={o.id}>
                  <button type="button" className="oi-row" onClick={() => open(o.id)}>
                    <SourceTile source={o.source} large />
                    <span>
                      <b className="oi-clip">{o.customer.name[lang]}</b>
                      <span className="oi-sub oi-num">
                        {sourceName(o.source, t)} · {linesText(o.lines.length)}
                      </span>
                    </span>
                    <span>
                      <StatusBadge status={statusOf(o)} t={t} />
                      <span className="oi-sub oi-num">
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

      {mine.length > 0 && (
        <div className="oi-queue-foot">
          <span className="oi-sub oi-num">
            <span className="oi-foot-wide">
              {fill(t("{a} of {b} orders · {c} sent today"), {
                a: rows.length,
                b: listed.length,
                c: count.sent,
              })}
            </span>
            <span className="oi-only-phone">{fill(t("{c} sent today"), { c: count.sent })}</span>
          </span>
          <Pager at={at} pages={pages} setPage={setPage} />
        </div>
      )}
    </section>
  );
}
