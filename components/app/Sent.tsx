"use client";

// Sent: the record of every order that has reached SoftOne, newest first, across days.
// The Order queue is what is still to do; an order moves from there to here the moment it is sent.
import { todayIs } from "@/lib/app/clock";
import type { Order, Source } from "@/lib/app/data";
import { SOURCE_ORDER, fill, orderMatches, when } from "@/lib/app/logic";
import { Empty, ListSearch, PageHead, Pager, Steady, useApp, usePages } from "@/components/app/app";
import Picker from "@/components/app/Picker";
import { SourceTile, sourceName, sourceOf } from "@/components/app/parts";

type Span = "all" | "today" | "yesterday" | "week" | "month" | "earlier";
const SPANS: Span[] = ["all", "today", "yesterday", "week", "month"];

export default function Sent() {
  const { lang, t, orders, history, query, setQuery, open, param, setParam } = useApp();
  // Which days are shown is kept in the address (/app?view=sent&span=today), so a link can ask for it and
  // the trail at the top can name it.
  const asked = param("span") as Span | null;
  const span: Span = asked && (SPANS.includes(asked) || asked === "earlier") ? asked : "all";
  const setSpan = (s: Span) => setParam("span", s === "all" ? null : s);
  const askedChannel = param("channel") as Source | null;

  const all = [...orders.filter((o) => o.sent), ...history].sort((a, b) =>
    (b.sentAt ?? "").localeCompare(a.sentAt ?? ""),
  );
  const today = todayIs();
  const daysBack = (n: number) =>
    new Date(Date.parse(`${today}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
  const isToday = (o: Order) => o.sentAt?.slice(0, 10) === today;
  // When it was sent: today, yesterday, the last 7 days or the last 30, today included.
  const inSpan = (s: Span) => (o: Order) => {
    const d = o.sentAt?.slice(0, 10) ?? "";
    if (s === "all") return true;
    if (s === "today") return d === today;
    if (s === "earlier") return d !== today;
    if (s === "yesterday") return d === daysBack(1);
    return d > daysBack(s === "week" ? 7 : 30) && d <= today;
  };
  const spanName: Record<Span, string> = {
    all: t("Any time"),
    today: t("Today"),
    yesterday: t("Yesterday"),
    week: t("Last 7 days"),
    month: t("Last 30 days"),
    earlier: t("Earlier"),
  };
  const channel = askedChannel && all.some((o) => o.source === askedChannel) ? askedChannel : null;
  const inChannel = (o: Order) => !channel || o.source === channel;
  const found = (o: Order) => orderMatches(o, query);
  const q = query.trim().toLocaleLowerCase(lang);
  const listed = all.filter(inSpan(span)).filter(inChannel).filter(found);
  const narrowed = Boolean(channel || span !== "all" || query.trim());
  const clearAll = () => {
    setQuery("");
    setParam("span", null);
    setParam("channel", null);
  };
  const { rows, at, pages, setPage } = usePages(listed, 10, `${span}/${channel}/${q}`);
  /** "Today · 07:20", or "Mon 21 Dec · 14:05" for an earlier day. */
  const sentOn = (o: Order) => {
    if (!o.sentAt) return "";
    const w = when(o.sentAt, lang);
    return isToday(o) ? `${t("Today")} · ${w.time}` : `${w.weekday} ${w.day} ${w.month} · ${w.time}`;
  };
  const linesText = (n: number) => fill(t(n === 1 ? "{n} line" : "{n} lines"), { n });

  return (
    <>
      <PageHead
        title={t("Sent")}
        note={t("Every order sent to SoftOne, newest first. From here on, changes are made in SoftOne.")}
      />
      <section className="oi-card oi-queue" aria-label={t("Sent")}>
        {all.length === 0 ? (
          <Empty
            icon="up"
            title={t("Nothing sent yet")}
            note={t("Orders appear here once a person approves them and they reach SoftOne.")}
          />
        ) : (
          <>
            <div className="oi-queue-head">
              <div>
                <h2>{t("Sent")}</h2>
                <span className="oi-sub oi-num">
                  {fill(t("{a} of {b}"), { a: rows.length, b: listed.length })}
                </span>
              </div>
              <div className="oi-queue-tools">
                <ListSearch label={t("Search sent orders")} />
              </div>
            </div>
            {/* Each choice is counted with the other filter and the search applied, so a count is what you get. */}
            <div className="oi-filters" role="group" aria-label={t("Filters")}>
              <Picker
                label={t("Sent", "column")}
                value={span}
                on={span !== "all"}
                onChange={(v) => setSpan(v as Span)}
                choices={[...SPANS, ...(span === "earlier" ? (["earlier"] as Span[]) : [])].map((s) => ({
                  value: s as string,
                  name: spanName[s],
                  meta: String(all.filter(inChannel).filter(found).filter(inSpan(s)).length),
                }))}
              />
              <Picker
                label={t("Channel")}
                value={channel ?? ""}
                on={channel !== null}
                onChange={(v) => setParam("channel", v || null)}
                choices={[
                  {
                    value: "",
                    name: t("All channels"),
                    meta: String(all.filter(inSpan(span)).filter(found).length),
                  },
                  ...SOURCE_ORDER.filter((s) => all.some((o) => o.source === s)).map((s) => ({
                    value: s as string,
                    name: sourceName(s, t),
                    meta: String(
                      all
                        .filter(inSpan(span))
                        .filter(found)
                        .filter((o) => o.source === s).length,
                    ),
                  })),
                ]}
              />
              {narrowed && (
                <button type="button" className="oi-btn is-quiet is-small" onClick={clearAll}>
                  {t("Clear filters")}
                </button>
              )}
            </div>
            <Steady of={String(all.length)}>
              {rows.length === 0 ? (
                <Empty title={t("Nothing matches")} note={t("Try other words or clear the search.")}>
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
                          <th scope="col" style={{ width: "30%" }}>
                            {t("Customer")}
                          </th>
                          <th scope="col" style={{ width: "22%" }}>
                            {t("Sent", "column")}
                          </th>
                          <th scope="col" className="oi-drop" style={{ width: "16%" }}>
                            {t("Approved by")}
                          </th>
                          <th scope="col" style={{ width: "18%" }}>
                            {t("SoftOne order")}
                          </th>
                          <th scope="col" style={{ width: "14%" }}>
                            {t("Lines")}
                          </th>
                        </tr>
                      </thead>
                      <tbody key={`${span}/${q}/${at}`}>
                        {rows.map((o, i) => (
                          <tr key={o.id} style={{ ["--i" as string]: i }} onClick={() => open(o.id)}>
                            <td>
                              <div className="oi-who">
                                <SourceTile source={o.source} />
                                <span>
                                  <button type="button" className="oi-open oi-clip">
                                    {o.customer.name[lang]}
                                  </button>
                                  <span className="oi-sub oi-num">
                                    {o.id} · {sourceOf(o, t)}
                                  </span>
                                </span>
                              </div>
                            </td>
                            <td className="oi-num">{sentOn(o)}</td>
                            <td className="oi-drop">{o.approvedBy?.[lang]}</td>
                            <td className="oi-mono oi-code-cell">{o.erpNo}</td>
                            <td className="oi-num">{o.lines.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="oi-rows">
                    {rows.map((o) => (
                      <li key={o.id}>
                        <button type="button" className="oi-row" onClick={() => open(o.id)}>
                          <SourceTile source={o.source} large />
                          <span>
                            <b className="oi-clip">{o.customer.name[lang]}</b>
                            <span className="oi-sub oi-clip">
                              <span className="oi-mono">{o.erpNo}</span> · {o.approvedBy?.[lang]}
                            </span>
                          </span>
                          <span>
                            <b className="oi-num oi-sent-on">{sentOn(o)}</b>
                            <span className="oi-sub oi-num">{linesText(o.lines.length)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Steady>
            <div className="oi-queue-foot">
              <span className="oi-sub oi-num">{fill(t("{n} sent orders"), { n: listed.length })}</span>
              <Pager at={at} pages={pages} setPage={setPage} />
            </div>
          </>
        )}
      </section>
    </>
  );
}
