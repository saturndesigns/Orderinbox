"use client";

// The first screen: today's figures, the next trucks, and the start of the order list.
// A new workspace has none of that yet, so it opens on the three first steps.
import { useState } from "react";
import dynamic from "next/dynamic";
import { LINK_CODE, waited } from "@/lib/app/data";
import { now } from "@/lib/app/clock";
import {
  widerSlots,
  RANGES,
  SOURCE_COLOR,
  bySlot,
  cameOn,
  channelShares,
  dayOf,
  decimal,
  duration,
  fill,
  needsYou,
  oldestWait,
  partOfDay,
  rangeDates,
  rangeDays,
  statusOf,
  when,
  type Range,
} from "@/lib/app/logic";
import {
  OrdersNotRead,
  PageHead,
  SendReady,
  ViewLink,
  useApp,
  useWidth,
  type View,
} from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import OrderList from "@/components/app/OrderList";
import Picker from "@/components/app/Picker";
import { DayTile, StatusBadge, sourceName } from "@/components/app/parts";

// The charting library is fetched with the chart, after the page is up; the space for it is already held.
const HoursChart = dynamic(() => import("@/components/app/HoursChart"), { ssr: false });

export default function Overview() {
  const { lang, t, orders, history, loaded, open, param, setParam, lastWeek, user, ordersState } = useApp();
  if (!loaded) return <FirstSteps />;

  // The dates on show are kept in the address (/app?range=week), like the lists' filters.
  const asked = param("range") as Range | null;
  const range: Range = asked && RANGES.includes(asked) ? asked : "today";
  const isToday = range === "today";
  const change = (by: number, text: string, good: "up" | "down"): Change | undefined =>
    isToday && by !== 0 ? { rose: by > 0, text, good, said: by > 0 ? t("up") : t("down") } : undefined;
  /** Today's count against last week's by this time, as a percentage. More is good. */
  const middle = (minutes: number[]) => {
    const sorted = [...minutes].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  };
  const compared = lastWeek.orders > 0 || lastWeek.sent > 0;
  const percent = (now: number, then: number) => {
    // Nothing came in on that day last week: there is nothing to be a percentage of.
    if (then === 0) return undefined;
    const by = Math.round(((now - then) / then) * 1000) / 10;
    return change(by, `${decimal(by, lang)}%`, "up");
  };
  const { from, to } = rangeDays(range);
  const within = (day: string) => day >= from && day <= to;
  // What came in on these dates, and what went out on them: an order can come in on one day and be sent the next.
  const every = [...orders, ...history];
  const shown = every.filter((o) => within(cameOn(o)));
  // How long the orders of these dates took to go out: only those that came in on them and have been sent.
  const gone = shown.filter((o) => o.sent && o.sentAt);
  const wait = gone.length ? middle(gone.map(waited)) : null;
  // Today's list is the day's work: what came in today, and whatever from before is still not sent or discarded.
  // What was finished on an earlier day is in Sent and under the other dates.
  const carried = isToday ? orders.filter((o) => !o.sent && !o.discarded && !within(cameOn(o))) : [];
  const todays = [...shown, ...carried.filter((o) => !shown.includes(o))];
  const out = every.filter((o) => o.sent && within(dayOf(o)));
  const rangeName: Record<Range, string> = {
    today: t("Today"),
    yesterday: t("Yesterday"),
    week: t("Last 7 days"),
    month: t("This month"),
  };
  const byDay = from !== to;
  // Work waiting on a person is a "right now" figure: it does not move with the dates, like Up next and Send.
  const review = orders.filter(needsYou).length;
  const buyers = new Set(shown.map((o) => o.customer.code)).size;
  const greeting = {
    morning: t("Good morning, {name}"),
    afternoon: t("Good afternoon, {name}"),
    evening: t("Good evening, {name}"),
  }[partOfDay()];

  // What is still to go out: not sent, not discarded, and its delivery not already past.
  const at = now();
  const next = [...orders]
    .filter((o) => !o.sent && !o.discarded && o.delivery >= at)
    .sort((a, b) => a.delivery.localeCompare(b.delivery))
    .slice(0, 3);
  const shares = channelShares(shown);
  const hours = bySlot([...new Set([...shown, ...out])], range);
  const busiest = hours.reduce((a, b) => (b.received > a.received ? b : a));
  // The chart shows as many bars as its width has room for, about 17px for each pair. Where a day's half hours
  // do not fit, they are joined into hours, or wider still: a phone, a narrow column, a split screen alike.
  const [plotBox, plotWidth] = useWidth<HTMLDivElement>();
  const narrow = plotWidth > 0 && plotWidth < 520;
  const room = plotWidth > 0 ? Math.max(6, Math.floor((plotWidth - 30) / 17)) : hours.length;
  const plot = byDay ? { rows: hours, minutes: 30 } : widerSlots(hours, room);

  // Not sent, not discarded, and wanted within the next twelve hours or already late: soonest first.
  const horizon = new Date(Date.parse(`${at}:00Z`) + 12 * 3_600_000).toISOString().slice(0, 16);
  const dueSoon = orders
    .filter((o) => !o.sent && !o.discarded && o.delivery <= horizon)
    .sort((a, b) => a.delivery.localeCompare(b.delivery));
  const overdue = dueSoon.filter((o) => o.delivery < at).length;
  const left = shown.filter((o) => !o.sent && !o.discarded).length;
  const reviewTile = (
    <Kpi
      // Nothing waiting is not a warning.
      icon={review ? "alert" : "check"}
      tone={review ? "g-amber" : "g-green"}
      name={t("Needs review")}
      value={review}
      // A count of what is waiting now has no like day to set it against; how long the oldest has waited says more.
      keepNote
      note={
        review ? (
          <>
            {/* A phone's card is too narrow for the full wording. */}
            <span className="oi-foot-wide">
              {fill(t("oldest waiting {t}"), { t: duration(oldestWait(orders), lang) })}
            </span>
            <span className="oi-only-phone">
              {fill(t("oldest {t}"), { t: duration(oldestWait(orders), lang) })}
            </span>
          </>
        ) : (
          ""
        )
      }
      to="queue"
      params={{ filter: "review" }}
    />
  );

  if (ordersState !== "ready")
    return (
      <>
        <Hero>
          <PageHead
            title={fill(greeting, { name: user.name[lang] })}
            note={t("Here are today’s orders, newest first.")}
          />
        </Hero>
        <OrdersNotRead shape="overview" />
      </>
    );

  return (
    <>
      <Hero>
        <PageHead
          title={fill(greeting, { name: user.name[lang] })}
          note={
            isToday
              ? t("Here are today’s orders, newest first.")
              : t("Here are the orders for the dates you picked, soonest delivery first.")
          }
        >
          <Picker
            label={t("Dates")}
            heading={t("Quick ranges")}
            value={range}
            onChange={(r) => setParam("range", r === "today" ? null : r)}
            choices={RANGES.map((r) => ({ value: r, name: rangeName[r], meta: rangeDates(r) }))}
            faceClass="oi-date"
            face={
              <>
                <span>
                  <Icon name="calendar" size={14} />
                  <b>{rangeName[range]}</b>
                  <Icon name="down" size={12} stroke={2.2} />
                </span>
                <i />
                <span className="oi-num">{rangeDates(range)}</span>
              </>
            }
          />
          <SendReady />
        </PageHead>
      </Hero>

      {/* Two of the figures have a screen of their own and open it, already filtered. The other two are only figures. */}
      {/* A change is shown only for today, where there is a like day to set it against. */}
      <div className="oi-kpis">
        {/* Today's four: what came in and how far through it the day is, what waits on a person, what is due, and
            how quickly orders are going out. Other dates show what was sent where "due" would be. */}
        {isToday ? (
          <Kpi
            icon="inbox"
            tone="g-teal"
            name={t("Received today")}
            value={shown.length}
            change={percent(shown.length, lastWeek.orders)}
            keepNote
            // How far through them the day is: what has gone to the ERP, and what is still to go. It opens no
            // list: the number is everything that came in, and no one list holds both the sent and the unsent;
            // today's orders are listed just below.
            note={
              left === 0 && shown.length > 0
                ? t("all sent")
                : fill(t("{sent} sent · {n} left"), { sent: shown.length - left, n: left })
            }
          />
        ) : (
          <Kpi icon="inbox" tone="g-blue" name={t("Orders")} value={shown.length} note={rangeName[range]} />
        )}
        {reviewTile}
        {isToday ? (
          <Kpi
            // Nothing due is not a warning.
            icon={dueSoon.length ? "clock" : "check"}
            tone={overdue ? "g-amber" : dueSoon.length ? "g-blue" : "g-green"}
            name={t("Due soon")}
            value={dueSoon.length}
            keepNote
            note={
              overdue
                ? fill(t("{n} overdue"), { n: overdue })
                : dueSoon.length
                  ? fill(t("next {time}"), { time: when(dueSoon[0].delivery, lang).time })
                  : t("nothing due")
            }
            to="queue"
            params={overdue ? { day: "overdue" } : undefined}
          />
        ) : (
          <Kpi
            icon="up"
            tone="g-teal"
            name={t("Sent to SoftOne")}
            value={out.length}
            note={fill(t("{n} without edits"), { n: out.filter((o) => !o.edited).length })}
            to="sent"
            params={
              range === "yesterday"
                ? { span: "yesterday" }
                : range === "week"
                  ? { span: "week" }
                  : { span: "month" }
            }
          />
        )}
        <Kpi
          icon="clock"
          tone="g-green"
          name={t("Time to send")}
          // The wait is from a message arriving, or from the desk opening if it came in the night, to the ERP. The
          // middle one of the orders is shown, so one order left for a day does not speak for all of them.
          value={wait === null ? "–" : duration(wait, lang)}
          change={
            wait === null || lastWeek.sent === 0
              ? undefined
              : change(wait - lastWeek.wait, duration(Math.abs(wait - lastWeek.wait), lang), "down")
          }
          note={t("typical, arrival to SoftOne")}
        />
      </div>
      {isToday && compared && (
        <p className="oi-sub oi-kpis-vs">{t("Changes are against the same day last week, by this time.")}</p>
      )}

      {range !== "yesterday" && next.length > 0 && (
        <section className="oi-tray oi-next" aria-labelledby="oi-next-title">
          <div className="oi-next-head">
            <b id="oi-next-title">{t("Up next")}</b>
            <span className="oi-sub oi-num">
              {fill(t(next.length === 1 ? "{n} truck before {time}" : "{n} trucks before {time}"), {
                n: next.length,
                time: when(next[next.length - 1].delivery, lang).time,
              })}
            </span>
          </div>
          <div className="oi-next-row">
            {next.map((o) => (
              <button key={o.id} type="button" className="oi-card oi-next-card" onClick={() => open(o.id)}>
                <DayTile order={o} lang={lang} />
                <span>
                  <b className="oi-clip">{o.customer.name[lang]}</b>
                  <span className="oi-sub oi-num oi-clip">
                    {when(o.delivery, lang).time} ·{" "}
                    {fill(t(o.lines.length === 1 ? "{n} line" : "{n} lines"), { n: o.lines.length })}
                  </span>
                </span>
                <StatusBadge status={statusOf(o)} t={t} />
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="oi-charts">
        <section className="oi-card oi-panel" aria-labelledby="oi-hours-title">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-hours-title">{byDay ? t("Orders by day") : t("Orders by hour")}</h2>
              <span className="oi-sub">
                {byDay
                  ? t("Received against sent, each day.")
                  : plot.minutes === 30
                    ? t("Received against sent, every half hour.")
                    : plot.minutes === 60
                      ? t("Received against sent, every hour.")
                      : fill(t("Received against sent, every {n} hours."), { n: plot.minutes / 60 })}
              </span>
            </div>
          </div>
          <div className="oi-legend">
            <span>
              <i className="is-received" />
              {t("Received")}
            </span>
            <span>
              <i className="is-sent" />
              {t("Sent")}
            </span>
          </div>
          {/* The picture is for the pointer and the arrow keys; the table under it says the same to a screen reader. */}
          <div className="oi-plot" ref={plotBox}>
            <HoursChart
              rows={plot.rows}
              narrow={narrow}
              width={plotWidth}
              names={{ received: t("Received"), sent: t("Sent") }}
            />
          </div>
          {/* A table ignores a set width, so the box around it is what hides it from sight. */}
          <div className="oi-sr">
            <table>
              <caption>
                {byDay ? t("Orders by day") : t("Orders by hour")}.{" "}
                {fill(
                  byDay
                    ? t("Busiest day: {time} ({n} received)")
                    : t("Busiest half hour: {time} ({n} received)"),
                  { time: busiest.label, n: busiest.received },
                )}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{byDay ? t("Day") : t("Time")}</th>
                  <th scope="col">{t("Received")}</th>
                  <th scope="col">{t("Sent")}</th>
                </tr>
              </thead>
              <tbody>
                {hours.map((h) => (
                  <tr key={h.label}>
                    <th scope="row">{h.span}</th>
                    <td>{h.received}</td>
                    <td>{h.sent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-channel-title">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-channel-title">{t("By channel")}</h2>
              <span className="oi-sub">
                {isToday ? t("Where today’s orders came from.") : t("Where these orders came from.")}
              </span>
            </div>
          </div>
          <div className="oi-total">
            <b className="oi-num">{shown.length}</b>
            <span className="oi-sub">{t("orders")}</span>
          </div>
          <div className="oi-strip" aria-hidden="true">
            {shares.flatMap((s) =>
              Array.from({ length: s.marks }, (_, i) => (
                <i key={`${s.source}${i}`} style={{ ["--c" as string]: SOURCE_COLOR[s.source] }} />
              )),
            )}
          </div>
          <ul className="oi-shares">
            {shares.map((s) => (
              <li key={s.source}>
                <span
                  className="oi-dot is-8"
                  style={{ ["--c" as string]: SOURCE_COLOR[s.source] }}
                  aria-hidden="true"
                />
                <b>{sourceName(s.source, t)}</b>
                <span className="oi-num">{s.percent}%</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* The whole day, sent orders included. The Order queue screen is the part of it still to do. */}
      {isToday ? (
        <OrderList
          title={t("Today’s orders")}
          perPage={5}
          tabs={["all", "review", "ready", "sent"]}
          inAddress
          from={todays}
          // The one that has just come in is at the top, so the list is seen to move as orders arrive; what is
          // left from earlier days follows, each with the day it came in.
          newest
        />
      ) : (
        <OrderList
          title={
            {
              yesterday: t("Yesterday’s orders"),
              week: t("Orders, last 7 days"),
              month: t("Orders this month"),
            }[range]
          }
          perPage={5}
          tabs={["all", "review", "ready", "sent"]}
          from={shown}
          inAddress
          newest={range !== "yesterday"}
        />
      )}
    </>
  );
}

/** The dashboard's painted header: the sky and Hermes behind the greeting. Decoration only, so the statue has no name. */
function Hero({ flat = false, children }: { flat?: boolean; children: React.ReactNode }) {
  return (
    <div className={flat ? "oi-hero is-flat" : "oi-hero"}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="oi-hero-statue"
        src="/img/hermes.webp"
        alt=""
        width={895}
        height={835}
        decoding="async"
      />
    </div>
  );
}

/** What a new person sees: three steps that end with a first order on the screen. */
function FirstSteps() {
  const { lang, t, soon, loadSample, user } = useApp();
  const [codeShown, setCodeShown] = useState(false);
  return (
    <>
      <Hero flat>
        <PageHead
          title={fill(t("Welcome to Order Inbox, {name}"), { name: user.name[lang] })}
          note={t("Three steps and your first order is in.")}
        />
      </Hero>
      <section className="oi-tray oi-start" aria-labelledby="oi-start-title">
        {/* Nothing is connected yet, so no step can be done: the count starts at none and says so. */}
        <div className="oi-next-head">
          <b id="oi-start-title">{t("Get started")}</b>
          <span className="oi-chip is-plain oi-num">{fill(t("{a} of {b} done"), { a: 0, b: 3 })}</span>
        </div>
        <ol className="oi-steps">
          <li className="oi-card oi-step">
            <StepTop n={1} icon="people" tone="g-blue" />
            <h3>{t("Bring in your customers and products")}</h3>
            <p>{t("So orders match your own codes. Import a file now, or connect SoftOne.")}</p>
            <span className="oi-step-actions">
              <button type="button" className="oi-btn is-ink" onClick={soon}>
                {t("Import a file")}
              </button>
              <ViewLink to="softone" className="oi-btn">
                {t("Connect SoftOne")}
              </ViewLink>
            </span>
          </li>
          <li className="oi-card oi-step">
            <StepTop n={2} icon="chat" tone="g-teal" />
            <h3>{t("Link your Viber or WhatsApp")}</h3>
            <p>
              {t(
                "Send this code once to the Order Inbox contact. After that, anything you forward lands here under your name.",
              )}
            </p>
            {codeShown ? (
              <span className="oi-code">
                <span className="oi-sub">{t("Your code")}</span>
                <b className="oi-mono oi-num">{LINK_CODE}</b>
              </span>
            ) : (
              <span className="oi-step-actions">
                <button type="button" className="oi-btn" onClick={() => setCodeShown(true)}>
                  {t("Show my code")}
                </button>
              </span>
            )}
          </li>
          <li className="oi-card oi-step">
            <StepTop n={3} icon="up" tone="g-green" />
            <h3>{t("Forward your first order")}</h3>
            <p>{t("Forward a customer’s message, or see how it works with sample orders first.")}</p>
            <span className="oi-step-actions">
              <button type="button" className="oi-btn" onClick={loadSample}>
                {t("Load sample orders")}
              </button>
            </span>
          </li>
        </ol>
      </section>
      <OrderList title={t("Order queue")} perPage={5} />
    </>
  );
}

function StepTop({ n, icon, tone }: { n: number; icon: IconName; tone: string }) {
  const { t } = useApp();
  return (
    <span className="oi-step-top">
      <span className={`oi-tile is-24 ${tone}`} aria-hidden="true">
        <Icon name={icon} size={13} stroke={2.2} />
      </span>
      <span className="oi-step-no">{fill(t("Step {n}"), { n })}</span>
    </span>
  );
}

/**
 * How a figure moved. The arrow follows the direction; the colour says whether that direction is good for this
 * figure: more orders is good, more waiting for review is not.
 */
type Change = { rose: boolean; text: string; good: "up" | "down"; said: string };

function Kpi({
  icon,
  tone,
  name,
  value,
  change,
  note,
  keepNote = false,
  to,
  params,
}: {
  icon: IconName;
  tone: string;
  name: string;
  value: number | string;
  /** A change against an earlier period. Left out when there is nothing to compare with. */
  change?: Change;
  note: React.ReactNode;
  /** Show the note on a phone as well, where the others are left out for room. */
  keepNote?: boolean;
  /** The screen this figure opens, with the filter to start on. */
  to?: View;
  params?: Record<string, string>;
}) {
  const inside = (
    <>
      <div className="oi-card">
        <span className="oi-kpi-name">
          <span className={`oi-tile ${tone}`} aria-hidden="true">
            {/* The exclamation mark is only two strokes, so it is drawn heavier to carry the same weight as the others. */}
            <Icon name={icon} size={15} stroke={icon === "alert" ? 3 : 2.2} />
          </span>
          {name}
          {/* The arrow is what tells a figure you can open from one you can only read. */}
          {to && (
            <span className="oi-kpi-go" aria-hidden="true">
              <Icon name="right" size={13} stroke={2.2} />
            </span>
          )}
        </span>
        <span className="oi-kpi-value oi-num">{value}</span>
      </div>
      <div className="oi-kpi-foot">
        {change && (
          <span
            className={change.rose === (change.good === "up") ? "oi-chip oi-num" : "oi-chip is-warm oi-num"}
          >
            <Icon name={change.rose ? "trendUp" : "trendDown"} size={12} stroke={2.4} />
            <span className="oi-sr">{change.said} </span>
            {change.text}
          </span>
        )}
        <span className={keepNote ? "oi-sub oi-clip is-kept" : "oi-sub oi-clip"}>{note}</span>
      </div>
    </>
  );
  if (to)
    return (
      <ViewLink to={to} params={params} className="oi-tray oi-kpi is-link">
        {inside}
      </ViewLink>
    );
  return <div className="oi-tray oi-kpi">{inside}</div>;
}
