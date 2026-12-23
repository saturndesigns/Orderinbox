"use client";

// The first screen: today's figures, the next trucks, and the start of the order list.
// A new workspace has none of that yet, so it opens on the three first steps.
import { useState } from "react";
import { LINK_CODE, STATS, USER } from "@/lib/app/data";
import {
  SOURCE_COLOR,
  channelShares,
  decimal,
  duration,
  fill,
  oldestWait,
  statusOf,
  today,
  when,
} from "@/lib/app/logic";
import { PageHead, SendReady, ViewLink, useApp, type View } from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import OrderList from "@/components/app/OrderList";
import { DayTile, StatusBadge, sourceName } from "@/components/app/parts";

export default function Overview() {
  const { lang, t, orders, loaded, count, open } = useApp();
  if (!loaded) return <FirstSteps />;

  const next = [...orders]
    .filter((o) => !o.sent)
    .sort((a, b) => a.delivery.localeCompare(b.delivery))
    .slice(0, 3);
  const shares = channelShares(orders);

  return (
    <>
      <PageHead
        title={fill(t("Good morning, {name}"), { name: USER.name[lang] })}
        note={t("Here are today’s orders, soonest delivery first.")}
      >
        <div className="oi-date">
          <span>
            <Icon name="calendar" size={14} />
            <b>{t("Today")}</b>
          </span>
          <i />
          <span className="oi-num">{today()}</span>
        </div>
        <SendReady />
      </PageHead>

      {/* Three of the four figures have a list behind them and open it, already filtered. The fourth is only a figure. */}
      <div className="oi-kpis">
        <Kpi
          icon="inbox"
          tone="g-blue"
          name={t("Orders today")}
          value={count.all}
          chip={`${decimal(STATS.ordersVsLastWeek, lang)}%`}
          trend="trendUp"
          note={t("vs last Tuesday")}
          jumpTo="oi-today"
        />
        <Kpi
          icon="alert"
          tone="g-amber"
          name={t("Needs review")}
          value={count.review}
          chip={String(Math.abs(STATS.reviewVsYesterday))}
          trend="trendDown"
          warm
          note={count.review ? fill(t("oldest waiting {t}"), { t: duration(oldestWait(orders), lang) }) : ""}
          to="queue"
          params={{ filter: "review" }}
        />
        <Kpi
          icon="up"
          tone="g-teal"
          name={t("Sent to SoftOne")}
          value={count.sent}
          chip={`${decimal(STATS.sentVsLastWeek, lang)}%`}
          trend="trendUp"
          note={fill(t("{n} without edits"), { n: orders.filter((o) => o.sent && !o.edited).length })}
          to="sent"
          params={{ span: "today" }}
        />
        <Kpi
          icon="clock"
          tone="g-green"
          name={t("Time per order")}
          value={STATS.timePerOrder}
          chip={STATS.timeSaved}
          trend="trendDown"
          note={t("message to ERP")}
        />
      </div>

      {next.length > 0 && (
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
              <h2 id="oi-hours-title">{t("Orders by hour")}</h2>
              <span className="oi-sub">{t("Received against sent, every half hour.")}</span>
            </div>
          </div>
          <div className="oi-legend">
            <span>
              <i />
              {t("Sent")}
            </span>
            <span>
              <i />
              {t("Received")}
            </span>
          </div>
          <div className="oi-bars" role="img" aria-label={t("Peak at 08:30 with 12 orders")}>
            <div className="oi-bars-scale oi-num">
              <span>12</span>
              <span>8</span>
              <span>4</span>
              <span>0</span>
            </div>
            <div className="oi-bars-plot">
              <div className="oi-bars-area">
                {STATS.received.map((r, i) => (
                  <span key={i} style={{ ["--i" as string]: i }}>
                    <i style={{ height: `${r}%` }} />
                    <i style={{ height: `${STATS.sent[i]}%` }} />
                  </span>
                ))}
              </div>
              <div className="oi-bars-hours oi-num">
                {STATS.hours.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-channel-title">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-channel-title">{t("By channel")}</h2>
              <span className="oi-sub">{t("Where today’s orders came from.")}</span>
            </div>
          </div>
          <div className="oi-total">
            <b className="oi-num">{count.all}</b>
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
      <div id="oi-today" className="oi-anchor">
        <OrderList title={t("Today’s orders")} perPage={5} tabs={["all", "review", "ready", "sent"]} />
      </div>
    </>
  );
}

/** What a new person sees: three steps that end with a first order on the screen. */
function FirstSteps() {
  const { lang, t, soon, loadSample } = useApp();
  const [codeShown, setCodeShown] = useState(false);
  return (
    <>
      <PageHead
        title={fill(t("Welcome to Order Inbox, {name}"), { name: USER.name[lang] })}
        note={t("Three steps and your first order is in.")}
      />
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

function Kpi({
  icon,
  tone,
  name,
  value,
  chip,
  trend,
  note,
  warm = false,
  to,
  params,
  jumpTo,
}: {
  icon: IconName;
  tone: string;
  name: string;
  value: number | string;
  chip: string;
  trend: IconName;
  note: string;
  warm?: boolean;
  /** The screen this figure opens, with the filter to start on. */
  to?: View;
  params?: Record<string, string>;
  /** Or the id of the list further down this screen that it jumps to. */
  jumpTo?: string;
}) {
  const inside = (
    <>
      <div className="oi-card">
        <span className="oi-kpi-name">
          <span className={`oi-tile is-24 ${tone}`} aria-hidden="true">
            <Icon name={icon} size={13} stroke={2.2} />
          </span>
          {name}
          {/* The arrow is what tells a figure you can open from one you can only read. */}
          {(to || jumpTo) && (
            <span className="oi-kpi-go" aria-hidden="true">
              <Icon name={to ? "right" : "down2"} size={13} stroke={2.2} />
            </span>
          )}
        </span>
        <span className="oi-kpi-value oi-num">{value}</span>
      </div>
      <div className="oi-kpi-foot">
        <span className={warm ? "oi-chip is-warm oi-num" : "oi-chip oi-num"}>
          <Icon name={trend} size={12} stroke={2.4} />
          {chip}
        </span>
        <span className="oi-sub oi-clip">{note}</span>
      </div>
    </>
  );
  if (to)
    return (
      <ViewLink to={to} params={params} className="oi-tray oi-kpi is-link">
        {inside}
      </ViewLink>
    );
  if (jumpTo)
    return (
      <a
        href={`#${jumpTo}`}
        className="oi-tray oi-kpi is-link"
        onClick={(e) => {
          e.preventDefault();
          const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          document
            .getElementById(jumpTo)
            ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
        }}
      >
        {inside}
      </a>
    );
  return <div className="oi-tray oi-kpi">{inside}</div>;
}
