"use client";

// The app's first screen: today's orders, soonest delivery first, with review and approval on top of it.
// It runs on the sample data in lib/app/data.ts. Each change a person makes (confirming a product, approving,
// sending) is one of the functions below, which is where calls to the back end will go.
import { useEffect, useRef, useState } from "react";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/app/el";
import { LINK_CODE, SAMPLE_ORDERS, STATS, USER, type Line, type Order } from "@/lib/app/data";
import {
  SOURCE_COLOR,
  byDelivery,
  channelShares,
  decimal,
  duration,
  fill,
  matchedTenths,
  needsYou,
  oldestWait,
  statusOf,
  today,
  when,
} from "@/lib/app/logic";
import Icon, { type IconName } from "@/components/app/Icon";
import MatchDialog, { type Choice } from "@/components/app/MatchDialog";
import OrderDrawer from "@/components/app/OrderDrawer";
import SettingsDialog from "@/components/app/SettingsDialog";
import { DayTile, Logo, SourceTile, StatusBadge, sourceName } from "@/components/app/parts";

type Filter = "all" | "review" | "ready" | "sent";
const PER_PAGE = 5;
/** How long the pretend send takes, so the "Sending…" state can be seen. */
const SEND_MS = 900;

export default function Workspace({ lang, fresh = false }: { lang: Lang; fresh?: boolean }) {
  const t = tr(lang, el);
  // A new workspace has no orders: it opens on the three first steps instead of a page of zeros.
  const [orders, setOrders] = useState<Order[]>(fresh ? [] : SAMPLE_ORDERS);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [lineId, setLineId] = useState<string | null>(null);
  const [sending, setSending] = useState<string[]>([]);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [codeShown, setCodeShown] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const say = (text: string) => {
    const id = Date.now();
    setToast({ text, id });
    later(() => setToast((now) => (now?.id === id ? null : now)), 3200);
  };
  const soon = () => say(t("This part isn’t built yet"));

  const sorted = [...orders].sort(byDelivery);
  const count = {
    all: orders.length,
    review: orders.filter(needsYou).length,
    ready: orders.filter((o) => statusOf(o) === "ready").length,
    sent: orders.filter((o) => o.sent).length,
  };
  const q = query.trim().toLocaleLowerCase(lang);
  const listed = sorted
    .filter((o) => filter === "all" || (filter === "review" ? needsYou(o) : statusOf(o) === filter))
    .filter(
      (o) =>
        !q || o.customer.name[lang].toLocaleLowerCase(lang).includes(q) || o.id.toLowerCase().includes(q),
    );
  const pages = Math.max(1, Math.ceil(listed.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const rows = listed.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE);
  const next = sorted.filter((o) => !o.sent).slice(0, 3);
  const open = orders.find((o) => o.id === openId) ?? null;
  const line = open?.lines.find((l) => l.id === lineId) ?? null;
  const empty = orders.length === 0;

  /** Sends orders to the ERP as drafts. Here it only waits a moment and marks them sent. */
  function send(ids: string[], done: string) {
    if (!ids.length) return;
    setSending((now) => [...now, ...ids]);
    later(() => {
      setOrders((now) => now.map((o) => (ids.includes(o.id) ? { ...o, sent: true } : o)));
      setSending((now) => now.filter((id) => !ids.includes(id)));
      setOpenId((now) => (now && ids.includes(now) ? null : now));
      say(done);
    }, SEND_MS);
  }
  const sendAllReady = () => {
    const ids = orders.filter((o) => statusOf(o) === "ready" && !sending.includes(o.id)).map((o) => o.id);
    send(
      ids,
      ids.length === 1
        ? t("Order sent to SoftOne")
        : fill(t("{n} orders sent to SoftOne"), { n: ids.length }),
    );
  };
  /** A person has settled a line: it now points at the product, quantity and unit they chose. */
  function settle(orderId: string, id: string, c: Choice) {
    setOrders((now) =>
      now.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              edited: true,
              lines: o.lines.map((l): Line =>
                l.id === id ? { ...l, productId: c.productId, qty: c.qty, unit: c.unit, state: "sure" } : l,
              ),
            },
      ),
    );
    setLineId(null);
  }
  const pickFilter = (f: Filter) => {
    setFilter(f);
    setPage(0);
  };
  const focusSearch = () => {
    searchRef.current?.scrollIntoView({ block: "center" });
    searchRef.current?.focus({ preventScroll: true });
  };

  const home = lang === "el" ? "/el/app" : "/app";
  // Changing language keeps a new workspace new.
  const state = empty && fresh ? "?new=1" : "";
  // The person's own settings, language among them, open from their initial.
  const you = (
    <button
      type="button"
      className="oi-avatar"
      aria-label={t("Your settings")}
      title={t("Your settings")}
      onClick={() => setSettingsOpen(true)}
    >
      {USER.initial[lang]}
    </button>
  );
  const menu: { icon: IconName; name: string; here?: boolean; badge?: number }[] = [
    { icon: "grid", name: t("Overview"), here: true },
    { icon: "inbox", name: t("Order queue"), badge: count.review },
    { icon: "up", name: t("Sent") },
    { icon: "people", name: t("Customers") },
    { icon: "box", name: t("Products") },
  ];
  // A plain function, not a component: the menu is redrawn with the screen and keeps no state of its own.
  const navItem = ({ icon, name, here, badge }: (typeof menu)[number]) =>
    here ? (
      <a key={name} href={home} className="oi-nav" aria-current="page" title={name}>
        <Icon name={icon} />
        <span className="oi-navtext">{name}</span>
      </a>
    ) : (
      <button key={name} type="button" className="oi-nav" title={name} onClick={soon}>
        <Icon name={icon} />
        <span className="oi-navtext">{name}</span>
        {badge ? <span className="oi-count oi-num">{badge}</span> : null}
      </button>
    );

  return (
    <div className="oi">
      <aside className="oi-side">
        <nav aria-label={t("Main")}>
          <span className="oi-brand">
            <Logo />
            <span>Order Inbox</span>
          </span>
          <span className="oi-navlabel">{t("Main menu")}</span>
          {menu.map(navItem)}
          <span className="oi-navlabel">{t("Channels")}</span>
          {navItem({ icon: "chat", name: "Viber · WhatsApp" })}
          {navItem({ icon: "mail", name: "Email" })}
          <span className="oi-navlabel is-last">{t("Settings")}</span>
          {navItem({ icon: "sync", name: "SoftOne" })}
          {navItem({ icon: "help", name: t("Help") })}
          <span className="oi-grow" />
          {/* Says what is true today. When the ERP is connected this card reports the last sync. */}
          <div className="oi-card oi-conn">
            <span className="oi-dot is-8" style={{ ["--c" as string]: "#a1a1aa" }} aria-hidden="true" />
            <span>
              <b>{t("Sample data")}</b>
              <span className="oi-sub">{t("Not connected to SoftOne yet")}</span>
            </span>
          </div>
        </nav>
      </aside>

      <div className="oi-main">
        <header className="oi-mobhead">
          <Logo mark={16} />
          <b>Order Inbox</b>

          {!empty && (
            <button type="button" className="oi-iconbtn" aria-label={t("Search")} onClick={focusSearch}>
              <Icon name="search" />
            </button>
          )}
          <button type="button" className="oi-iconbtn" aria-label={t("Notifications")} onClick={soon}>
            <Icon name="bell" />
          </button>
          {you}
        </header>
        <div className="oi-top">
          <span className="oi-crumbs">
            <Icon name="grid" size={14} />
            {t("Workspace")}
            <Icon name="right" size={12} stroke={2.4} />
            <b>{t("Overview")}</b>
          </span>
          <span className="oi-topright">
            {!empty && (
              <>
                <label className="oi-field">
                  <Icon name="search" />
                  <input
                    type="search"
                    value={query}
                    placeholder={t("Search")}
                    aria-label={t("Search")}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(0);
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="oi-iconbtn oi-only-narrow"
                  aria-label={t("Search")}
                  onClick={focusSearch}
                >
                  <Icon name="search" />
                </button>
              </>
            )}

            <button type="button" className="oi-iconbtn" aria-label={t("Notifications")} onClick={soon}>
              <Icon name="bell" />
            </button>
            {you}
          </span>
        </div>

        <main className="oi-page">
          <div className="oi-head">
            <div>
              <h1>
                {fill(t(empty ? "Welcome to Order Inbox, {name}" : "Good morning, {name}"), {
                  name: USER.name[lang],
                })}
              </h1>
              <p>
                {t(
                  empty
                    ? "Three steps and your first order is in."
                    : "Here are today’s orders, soonest delivery first.",
                )}
              </p>
            </div>
            {!empty && (
              <div className="oi-actions">
                <div className="oi-date">
                  <span>
                    <Icon name="calendar" size={14} />
                    <b>{t("Today")}</b>
                  </span>
                  <i />
                  <span className="oi-num">{today()}</span>
                </div>
                {count.ready > 0 && (
                  <button
                    type="button"
                    className="oi-btn is-ink"
                    disabled={sending.length > 0}
                    onClick={sendAllReady}
                  >
                    <Icon name="up" />
                    {sending.length > 0 ? t("Sending…") : fill(t("Send {n} ready"), { n: count.ready })}
                  </button>
                )}
              </div>
            )}
          </div>

          {empty ? (
            <>
              <section className="oi-tray oi-start" aria-label={t("Get started")}>
                <ol className="oi-steps">
                  <li className="oi-card oi-step">
                    <span className="oi-step-top">
                      <span className="oi-tile is-24 g-blue" aria-hidden="true">
                        <Icon name="people" size={13} stroke={2.2} />
                      </span>
                      <span className="oi-step-no">{fill(t("Step {n}"), { n: 1 })}</span>
                    </span>
                    <h3>{t("Bring in your customers and products")}</h3>
                    <p>{t("So orders match your own codes. Import a file now, or connect SoftOne.")}</p>
                    <span className="oi-step-actions">
                      <button type="button" className="oi-btn is-ink" onClick={soon}>
                        {t("Import a file")}
                      </button>
                      <button type="button" className="oi-btn" onClick={soon}>
                        {t("Connect SoftOne")}
                      </button>
                    </span>
                  </li>
                  <li className="oi-card oi-step">
                    <span className="oi-step-top">
                      <span className="oi-tile is-24 g-teal" aria-hidden="true">
                        <Icon name="chat" size={13} stroke={2.2} />
                      </span>
                      <span className="oi-step-no">{fill(t("Step {n}"), { n: 2 })}</span>
                    </span>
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
                    <span className="oi-step-top">
                      <span className="oi-tile is-24 g-green" aria-hidden="true">
                        <Icon name="up" size={13} stroke={2.2} />
                      </span>
                      <span className="oi-step-no">{fill(t("Step {n}"), { n: 3 })}</span>
                    </span>
                    <h3>{t("Forward your first order")}</h3>
                    <p>{t("Forward a customer’s message, or see how it works with sample orders first.")}</p>
                    <span className="oi-step-actions">
                      <button type="button" className="oi-btn" onClick={() => setOrders(SAMPLE_ORDERS)}>
                        {t("Load sample orders")}
                      </button>
                    </span>
                  </li>
                </ol>
              </section>
              <section className="oi-card oi-queue" aria-labelledby="oi-queue-title">
                <div className="oi-queue-head">
                  <h2 id="oi-queue-title">{t("Order queue")}</h2>
                </div>
                <div className="oi-empty">
                  <span className="oi-tile is-32 g-blue" aria-hidden="true">
                    <Icon name="inbox" size={17} stroke={2.2} />
                  </span>
                  <b>{t("No orders yet")}</b>
                  <span className="oi-sub">
                    {t("Orders you forward will appear here, soonest delivery first.")}
                  </span>
                </div>
              </section>
            </>
          ) : (
            <>
              <div className="oi-kpis">
                <Kpi
                  icon="inbox"
                  tone="g-blue"
                  name={t("Orders today")}
                  value={count.all}
                  chip={`${decimal(STATS.ordersVsLastWeek, lang)}%`}
                  trend="trendUp"
                  note={t("vs last Tuesday")}
                />
                <Kpi
                  icon="alert"
                  tone="g-amber"
                  name={t("Needs review")}
                  value={count.review}
                  chip={String(Math.abs(STATS.reviewVsYesterday))}
                  trend="trendDown"
                  warm
                  note={
                    count.review
                      ? fill(t("oldest waiting {t}"), { t: duration(oldestWait(orders), lang) })
                      : ""
                  }
                />
                <Kpi
                  icon="up"
                  tone="g-teal"
                  name={t("Sent to SoftOne")}
                  value={count.sent}
                  chip={`${decimal(STATS.sentVsLastWeek, lang)}%`}
                  trend="trendUp"
                  note={fill(t("{n} without edits"), { n: orders.filter((o) => o.sent && !o.edited).length })}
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
                      <button
                        key={o.id}
                        type="button"
                        className="oi-card oi-next-card"
                        onClick={() => setOpenId(o.id)}
                      >
                        <DayTile order={o} lang={lang} />
                        <span>
                          <b className="oi-clip">{o.customer.name[lang]}</b>
                          <span className="oi-sub oi-num oi-clip">
                            {when(o.delivery, lang).time} · {linesText(o.lines.length, t)}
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
                    {channelShares(orders).flatMap((s) =>
                      Array.from({ length: s.marks }, (_, i) => (
                        <i key={`${s.source}${i}`} style={{ ["--c" as string]: SOURCE_COLOR[s.source] }} />
                      )),
                    )}
                  </div>
                  <ul className="oi-shares">
                    {channelShares(orders).map((s) => (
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

              <section className="oi-card oi-queue" aria-labelledby="oi-queue-title">
                <div className="oi-queue-head">
                  <div>
                    <h2 id="oi-queue-title">{t("Order queue")}</h2>
                    <span className="oi-sub is-wide oi-num">
                      {fill(t("By delivery time · showing {a} of {b}"), { a: rows.length, b: listed.length })}
                    </span>
                    <span className="oi-sub oi-only-phone oi-num">
                      {fill(t("{a} of {b}"), { a: rows.length, b: listed.length })}
                    </span>
                  </div>
                  <div className="oi-queue-tools">
                    <div className="oi-tray oi-tabs" role="group" aria-label={t("Status")}>
                      {(
                        [
                          ["all", t("All")],
                          ["review", t("Review")],
                          ["ready", t("Ready", "filter")],
                          ["sent", t("Sent", "filter")],
                        ] as [Filter, string][]
                      ).map(([f, name]) => (
                        <button
                          key={f}
                          type="button"
                          aria-pressed={filter === f}
                          onClick={() => pickFilter(f)}
                        >
                          {name}
                          <span className="oi-num">{count[f]}</span>
                        </button>
                      ))}
                    </div>
                    <label className="oi-field">
                      <Icon name="search" />
                      <input
                        ref={searchRef}
                        type="search"
                        value={query}
                        placeholder={t("Search orders")}
                        aria-label={t("Search orders")}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setPage(0);
                        }}
                      />
                    </label>
                  </div>
                </div>

                {rows.length === 0 ? (
                  <div className="oi-empty">
                    <b>{t("No orders match")}</b>
                    <span className="oi-sub">{t("Try another filter or clear the search.")}</span>
                    <button
                      type="button"
                      className="oi-btn"
                      onClick={() => {
                        setQuery("");
                        pickFilter("all");
                      }}
                    >
                      {t("Clear")}
                    </button>
                  </div>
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
                        <tbody key={`${filter}/${at}`}>
                          {rows.map((o, i) => {
                            const w = when(o.delivery, lang);
                            const tenths = matchedTenths(o);
                            return (
                              <tr key={o.id} style={{ ["--i" as string]: i }} onClick={() => setOpenId(o.id)}>
                                <td>
                                  <div className="oi-who">
                                    <SourceTile source={o.source} />
                                    <span>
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
                                <td>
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
                            <button type="button" className="oi-row" onClick={() => setOpenId(o.id)}>
                              <SourceTile source={o.source} large />
                              <span>
                                <b className="oi-clip">{o.customer.name[lang]}</b>
                                <span className="oi-sub oi-num">
                                  {sourceName(o.source, t)} · {linesText(o.lines.length, t)}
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
                  <span className="oi-pager">
                    <span className="oi-sub oi-num">
                      <span className="oi-foot-wide">
                        {fill(t("Page {a} of {b}"), { a: at + 1, b: pages })}
                      </span>
                      <span className="oi-only-phone">{fill(t("{a} of {b}"), { a: at + 1, b: pages })}</span>
                    </span>
                    <button
                      type="button"
                      className="oi-iconbtn is-26"
                      aria-label={t("Previous page")}
                      disabled={at === 0}
                      onClick={() => setPage(at - 1)}
                    >
                      <Icon name="left" />
                    </button>
                    <button
                      type="button"
                      className="oi-iconbtn is-26"
                      aria-label={t("Next page")}
                      disabled={at >= pages - 1}
                      onClick={() => setPage(at + 1)}
                    >
                      <Icon name="right" />
                    </button>
                  </span>
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      <nav className="oi-tabbar" aria-label={t("Main")}>
        {(
          [
            ["grid", t("Overview"), true, false],
            ["inbox", t("Queue"), false, count.review > 0],
            ["up", t("Sent"), false, false],
            ["people", t("Customers"), false, false],
            ["dots", t("More"), false, false],
          ] as [IconName, string, boolean, boolean][]
        ).map(([icon, name, here, dot]) => (
          <button
            key={name}
            type="button"
            aria-current={here ? "page" : undefined}
            onClick={here ? () => window.scrollTo({ top: 0 }) : soon}
          >
            {/* The pill behind the icon is what marks the screen you are on, and it darkens under a press. */}
            <span className="oi-tabicon">
              <Icon name={icon} size={18} stroke={here ? 2.2 : 2} />
              {dot && <i aria-hidden="true" />}
            </span>
            {name}
          </button>
        ))}
      </nav>

      <OrderDrawer
        order={open}
        lang={lang}
        t={t}
        sending={open !== null && sending.includes(open.id)}
        onClose={() => setOpenId(null)}
        onLine={(l) => setLineId(l.id)}
        onSend={() => open && send([open.id], t("Order sent to SoftOne"))}
      />
      <SettingsDialog
        open={settingsOpen}
        lang={lang}
        t={t}
        query={state}
        onClose={() => setSettingsOpen(false)}
      />
      <MatchDialog
        target={open && line ? { order: open, line } : null}
        lang={lang}
        t={t}
        onUse={(c) => open && line && settle(open.id, line.id, c)}
        onClose={() => setLineId(null)}
      />

      <div role="status" aria-live="polite">
        {toast && (
          <div className="oi-toast" key={toast.id}>
            {toast.text}
          </div>
        )}
      </div>
    </div>
  );
}

const linesText = (n: number, t: ReturnType<typeof tr>) => fill(t(n === 1 ? "{n} line" : "{n} lines"), { n });

function Kpi({
  icon,
  tone,
  name,
  value,
  chip,
  trend,
  note,
  warm = false,
}: {
  icon: IconName;
  tone: string;
  name: string;
  value: number | string;
  chip: string;
  trend: IconName;
  note: string;
  warm?: boolean;
}) {
  return (
    <div className="oi-tray oi-kpi">
      <div className="oi-card">
        <span className="oi-kpi-name">
          <span className={`oi-tile is-24 ${tone}`} aria-hidden="true">
            <Icon name={icon} size={13} stroke={2.2} />
          </span>
          {name}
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
    </div>
  );
}
