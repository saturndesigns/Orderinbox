"use client";

// Sent: the record of every order that has reached SoftOne, newest first, across days.
// The Order queue is what is still to do; an order moves from there to here the moment it is sent.
import { todayIs } from "@/lib/app/clock";
import type { Order } from "@/lib/app/data";
import { fill, when } from "@/lib/app/logic";
import { Empty, ListSearch, PageHead, Pager, Steady, still, useApp, usePages } from "@/components/app/app";
import { SourceTile, sourceOf } from "@/components/app/parts";

type Span = "all" | "today" | "earlier";

export default function Sent() {
  const { lang, t, orders, history, query, setQuery, open, param, setParam } = useApp();
  // Which days are shown is kept in the address (/app?view=sent&span=today), so a link can ask for it and
  // the trail at the top can name it.
  const asked = param("span");
  const span: Span = asked === "today" || asked === "earlier" ? asked : "all";
  const setSpan = (s: Span) => setParam("span", s === "all" ? null : s);

  const all = [...orders.filter((o) => o.sent), ...history].sort((a, b) =>
    (b.sentAt ?? "").localeCompare(a.sentAt ?? ""),
  );
  const isToday = (o: Order) => o.sentAt?.slice(0, 10) === todayIs();
  const tally: Record<Span, number> = {
    all: all.length,
    today: all.filter(isToday).length,
    earlier: all.filter((o) => !isToday(o)).length,
  };
  const q = query.trim().toLocaleLowerCase(lang);
  const listed = all
    .filter((o) => span === "all" || (span === "today") === isToday(o))
    .filter(
      (o) =>
        !q || [o.customer.name[lang], o.id, o.erpNo ?? ""].some((s) => s.toLocaleLowerCase(lang).includes(q)),
    );
  const { rows, at, pages, setPage } = usePages(listed, 10, `${span}/${q}`);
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
                <div className="oi-tray oi-tabs" role="group" aria-label={t("Sent", "column")}>
                  {(
                    [
                      ["all", t("All")],
                      ["today", t("Today")],
                      ["earlier", t("Earlier")],
                    ] as [Span, string][]
                  ).map(([s, name]) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={span === s}
                      onClick={(e) => still(e.currentTarget, () => setSpan(s))}
                    >
                      {name}
                      <span className="oi-num">{tally[s]}</span>
                    </button>
                  ))}
                </div>
                <ListSearch label={t("Search sent orders")} />
              </div>
            </div>
            <Steady of={String(all.length)}>
              {rows.length === 0 ? (
                <Empty title={t("Nothing matches")} note={t("Try other words or clear the search.")}>
                  <button
                    type="button"
                    className="oi-btn"
                    onClick={() => {
                      setQuery("");
                      setSpan("all");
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
