"use client";

// One order, opened from the list: what the customer wrote beside what was read from it, then approve.
import { useEffect, useRef, useState } from "react";
import type { Lang, T } from "@/lib/i18n";
import {
  UNITS,
  product,
  type Customer,
  type DiscardReason,
  type Line,
  type Order,
  type UnitId,
} from "@/lib/app/data";
import { opens } from "@/lib/app/keep";
import {
  cameAt,
  duration,
  fill,
  fileLines,
  lineName,
  messageLines,
  messageParts,
  needsAmount,
  openLines,
  qtyText,
  statusOf,
  when,
  wordsOnly,
} from "@/lib/app/logic";
import Icon from "@/components/app/Icon";
import Picker from "@/components/app/Picker";
import { SourceTile, StatusBadge, sourceOf } from "@/components/app/parts";

/**
 * Opens and closes a <dialog> as a modal. The browser then keeps focus inside it, closes it on Escape
 * and makes the rest of the page inert. A click on the dimmed area behind it closes it too.
 */
export function useModal(open: boolean, onClose: () => void, guard?: () => boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Focus the panel, not its first button, so nothing inside starts out highlighted.
      d.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);
  return {
    ref,
    tabIndex: -1,
    onClose,
    // `guard` says there is something unsaved and asks the person about it. Escape and a click on the dimmed
    // area then do not close the dialog: the answer to that question does.
    onCancel: (e: React.SyntheticEvent<HTMLDialogElement>) => {
      if (guard?.()) e.preventDefault();
    },
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target === e.currentTarget && !guard?.()) onClose();
    },
  };
}

/** Keeps showing the last value while a panel animates shut, so it does not empty before it has gone. */
export function useLast<V>(value: V | null) {
  const last = useRef<V | null>(value);
  if (value !== null) last.current = value;
  return value ?? last.current;
}

export default function OrderDrawer({
  order,
  lang,
  t,
  customers,
  sending,
  onClose,
  onLine,
  onPick,
  onAmount,
  onDrop,
  onSend,
  onDiscard,
  onRestore,
  onCustomer,
}: {
  order: Order | null;
  lang: Lang;
  t: T;
  /** The customers an order can be moved to. */
  customers: Customer[];
  sending: boolean;
  onClose: () => void;
  onLine: (line: Line) => void;
  /** Answers a line that needed a person with one of the products offered beside it. */
  onPick: (line: Line, productId: string) => void;
  /** Says how many of a line whose product is sold in another unit than the customer used: in this unit. */
  onAmount: (line: Line, unit: UnitId) => void;
  /** Takes a line off the order. */
  onDrop: (line: Line) => void;
  onSend: () => void;
  /** Sets the order aside as not to be sent, with why. */
  onDiscard: (why: DiscardReason) => void;
  /** Puts a discarded order back in the queue. */
  onRestore: () => void;
  /** Names the right customer when the order was matched to the wrong one. */
  onCustomer: (code: string) => void;
}) {
  const modal = useModal(order !== null, onClose);
  const o = useLast(order);
  return (
    <dialog className="oi-drawer" aria-labelledby="oi-drawer-title" {...modal}>
      {o && (
        <Body
          o={o}
          lang={lang}
          t={t}
          customers={customers}
          sending={sending}
          onClose={onClose}
          onLine={onLine}
          onPick={onPick}
          onAmount={onAmount}
          onDrop={onDrop}
          onSend={onSend}
          onDiscard={onDiscard}
          onRestore={onRestore}
          onCustomer={onCustomer}
        />
      )}
    </dialog>
  );
}

/**
 * What the customer sent, at the top of the order. A message is shown as written, with the parts that need a
 * person marked; a long one is cut short until it is asked for. A file is not drawn out: it is named, with how
 * many lines it gave. When an order has both, each says what it gave.
 */
function Said({ o, lang, t }: { o: Order; lang: Lang; t: T }) {
  const [whole, setWhole] = useState(false);
  const [asked, setAsked] = useState(false);
  const parts = messageParts(o, lang);
  const said = messageLines(o);
  const filed = fileLines(o);
  const waiting = (lines: Line[]) => lines.filter((l) => l.state !== "sure").length;
  const long =
    (o.layout === "list" && said.length > 6) ||
    (o.raw !== undefined && (o.raw.split("\n").length > 7 || o.raw.length > 360));
  /** "6 lines from the message · 1 needs you" */
  const gave = (lines: Line[], one: string, many: string) => {
    const open = waiting(lines);
    const count = fill(lines.length === 1 ? one : many, { n: lines.length });
    return open ? `${count} · ${fill(t(open === 1 ? "{n} needs you" : "{n} need you"), { n: open })}` : count;
  };
  return (
    <>
      {parts.length > 0 && (
        <p id="oi-said-text" className={long && !whole ? "oi-bubble is-cut" : "oi-bubble"}>
          {parts.map((part, i) => (part.flag ? <mark key={i}>{part.text}</mark> : part.text))}
        </p>
      )}
      {long && (
        <div className="oi-said-more">
          <span className="oi-sub oi-num">
            {waiting(said) > 0 &&
              fill(
                t(
                  waiting(said) === 1
                    ? "{n} part needs a look, marked in the text"
                    : "{n} parts need a look, marked in the text",
                ),
                { n: waiting(said) },
              )}
          </span>
          <button
            type="button"
            className="oi-btn is-small"
            aria-expanded={whole}
            aria-controls="oi-said-text"
            onClick={() => setWhole(!whole)}
          >
            {whole ? t("Show less") : t("Show it all")}
          </button>
        </div>
      )}
      {o.attachment && (
        <>
          {said.length > 0 && (
            <span className="oi-sub oi-num">
              {gave(said, t("{n} line from the message"), t("{n} lines from the message"))}
            </span>
          )}
          <div className="oi-file">
            <span aria-hidden="true">
              <Icon
                name={
                  o.attachment.kind === "image"
                    ? "image"
                    : o.attachment.kind === "audio"
                      ? "mic"
                      : o.attachment.kind === "pdf"
                        ? "page"
                        : "sheet"
                }
                size={16}
              />
              {/* A photo that came with a real email is shown small, over its icon; one that will not load leaves the icon. */}
              {o.attachment.kind === "image" && opens(o.attachment.href) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={o.attachment.href}
                  alt=""
                  loading="lazy"
                  onError={(e) => (e.currentTarget.hidden = true)}
                />
              )}
            </span>
            <span>
              <b className="oi-clip">{o.attachment.name[lang]}</b>
              <span className="oi-sub oi-num">
                {o.attachment.unread === "kind"
                  ? t("Not read: this kind of file isn’t read")
                  : o.attachment.unread === "size"
                    ? t("Not read: this file is too big")
                    : o.attachment.unread === "broken"
                      ? t("This file couldn’t be read")
                      : o.attachment.unread === "empty"
                        ? t("No order lines found in this file")
                        : gave(filed, t("{n} line from the file"), t("{n} lines from the file"))}
              </span>
            </span>
            {opens(o.attachment.href) ? (
              <a className="oi-btn is-small" href={o.attachment.href} target="_blank" rel="noreferrer">
                {t("Open")}
              </a>
            ) : o.source === "typed" ? null : (
              <button type="button" className="oi-btn is-small" onClick={() => setAsked(true)}>
                {t("Open")}
              </button>
            )}
          </div>
          {o.attachment.heard && (
            <p className="oi-heard">
              <span className="oi-sub">{t("What was said")}</span>
              {o.attachment.heard}
            </p>
          )}
          {/* A sample order has no real file behind it. */}
          <span className="oi-sub" aria-live="polite">
            {o.attachment.removed
              ? t("The file was removed 30 days after this order was discarded.")
              : asked && t("This is sample data, so there is no file to open.")}
          </span>
        </>
      )}
      {/* A sample voice note or photo has no file behind it; it sits where a real one does. */}
      {!o.attachment && (o.source === "voice" || o.source === "photo") && (
        <div className="oi-file">
          <span aria-hidden="true">
            <Icon name={o.source === "voice" ? "mic" : "image"} size={14} />
          </span>
          <span>
            <b className="oi-clip">
              {o.source === "voice"
                ? `${t("voice-note")}-${o.received.replace(":", "")}.m4a`
                : `${t("photo")}-${o.received.replace(":", "")}.jpg`}
            </b>
            <span className="oi-sub">
              {o.source === "voice"
                ? fill(t("{length} · from {via}"), {
                    length: "0:24",
                    via: o.via === "whatsapp" ? "WhatsApp" : "Viber",
                  })
                : fill(t("from {via}"), { via: o.via === "whatsapp" ? "WhatsApp" : "Viber" })}
            </span>
          </span>
        </div>
      )}
    </>
  );
}

/**
 * The way out for something that should never reach the ERP: an email that was not an order, one that came in
 * twice, an order the customer called off. Asking why is the confirmation, so it takes two presses, not one.
 */
function Discard({
  t,
  why,
  onDiscard,
}: {
  t: T;
  why: Record<DiscardReason, string>;
  onDiscard: (why: DiscardReason) => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" className="oi-discard" onClick={() => setAsking(true)}>
        {t("Not an order? Discard it")}
      </button>
    );
  return (
    <div className="oi-set-aside is-asking" role="group" aria-label={t("Discard this order")}>
      <span>
        <b>{t("Why discard it?")}</b>
        <span className="oi-sub">{t("It won’t be sent to SoftOne. You can put it back later.")}</span>
      </span>
      <span className="oi-set-aside-a">
        {(Object.keys(why) as DiscardReason[]).map((k) => (
          <button key={k} type="button" className="oi-btn is-small" onClick={() => onDiscard(k)}>
            {/* The last choice gives no reason: it only discards. */}
            {k === "none" ? t("Just discard") : why[k]}
          </button>
        ))}
        <button type="button" className="oi-btn is-small is-quiet" onClick={() => setAsking(false)}>
          {t("Keep the order")}
        </button>
      </span>
    </div>
  );
}

function Body({
  o,
  lang,
  t,
  customers,
  sending,
  onClose,
  onLine,
  onPick,
  onAmount,
  onDrop,
  onSend,
  onDiscard,
  onRestore,
  onCustomer,
}: {
  o: Order;
  lang: Lang;
  t: T;
  customers: Customer[];
  sending: boolean;
  onClose: () => void;
  onLine: (line: Line) => void;
  /** Answers a line that needed a person with one of the products offered beside it. */
  onPick: (line: Line, productId: string) => void;
  /** Says how many of a line whose product is sold in another unit than the customer used: in this unit. */
  onAmount: (line: Line, unit: UnitId) => void;
  /** Takes a line off the order. */
  onDrop: (line: Line) => void;
  onSend: () => void;
  onDiscard: (why: DiscardReason) => void;
  onRestore: () => void;
  /** Names the right customer when the order was matched to the wrong one. */
  onCustomer: (code: string) => void;
}) {
  // A sent order is changed in the ERP, and a discarded one is not to be worked on: neither opens its lines.
  const locked = o.sent || Boolean(o.discarded);
  const why = {
    "not-order": t("Not an order"),
    duplicate: t("Duplicate"),
    cancelled: t("Customer cancelled"),
    // No reason given: nothing is said after "Discarded".
    none: "",
  };
  const status = statusOf(o);
  const open = openLines(o);
  const w = when(o.delivery, lang);
  const n = o.lines.length;
  const via = o.via === "whatsapp" ? "WhatsApp" : "Viber";
  // Set when Approve is pressed while lines still wait for an answer: the count is then said beside the button.
  const [nudged, setNudged] = useState(false);
  const approve = () => {
    if (open.length === 0) return onSend();
    setNudged(true);
    document.querySelector(".oi-ask")?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const steps = [
    {
      name: t("Received", "step"),
      // Who brought it in: forwarded from their email or phone, or typed in here.
      sub: [
        sourceOf(o, t),
        cameAt(o, lang),
        o.by && fill(o.emailId ? t("forwarded by {name}") : t("added by {name}"), { name: o.by }),
      ]
        .filter(Boolean)
        .join(" · "),
      state: "done",
    },
    {
      name: t("Read"),
      sub: fill(t(n === 1 ? "{n} line found · {time}" : "{n} lines found · {time}"), {
        n,
        time: cameAt(o, lang),
      }),
      state: "done",
    },
    {
      name: t("Review"),
      sub: o.sent
        ? [t("Approved"), o.approvedBy?.[lang], o.sentAt?.slice(11, 16)].filter(Boolean).join(" · ")
        : o.discarded
          ? [t("Discarded", "status"), why[o.discarded.why]].filter(Boolean).join(" · ")
          : open.length
            ? fill(t(open.length === 1 ? "{n} line needs you" : "{n} lines need you"), { n: open.length })
            : t("Waiting for your approval"),
      state: o.sent ? "done" : o.discarded ? "todo" : "now",
    },
    {
      name: "SoftOne",
      sub: o.erpNo
        ? `${t("Draft sales order")} · ${o.erpNo}`
        : o.discarded
          ? t("Not sent")
          : t("Draft sales order"),
      state: o.sent ? "done" : "todo",
    },
  ];

  return (
    <>
      <header className="oi-sheet-head">
        <SourceTile source={o.source} large />
        <div>
          <h2 id="oi-drawer-title">{o.customer.name[lang]}</h2>
          <span className="oi-sub oi-num">
            {o.id} · {sourceOf(o, t)} · {cameAt(o, lang)}
            {o.by ? ` · ${fill(t("by {name}"), { name: o.by })}` : ""}
          </span>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>

      <div className="oi-sheet-body">
        {o.discarded && (
          <div className="oi-set-aside" role="status">
            <span>
              <b>{t("Discarded", "status")}</b>
              <span className="oi-sub">
                {o.discarded.why === "none"
                  ? fill(t("by {name}"), { name: o.discarded.by })
                  : fill(t("{why} · by {name}"), { why: why[o.discarded.why], name: o.discarded.by })}
              </span>
            </span>
            <span className="oi-sub">{t("Not sent to SoftOne. Out of the queue and the counts.")}</span>
          </div>
        )}
        <section className="oi-card oi-said">
          <div className="oi-said-top">
            <span>
              <b className="oi-num">{n}</b>
              {t(n === 1 ? "line" : "lines")}
            </span>
            <StatusBadge status={status} t={t} wording="long" />
          </div>
          <Said key={o.id} o={o} lang={lang} t={t} />
        </section>

        <h3>{t("Order lines")}</h3>
        <ul className="oi-lines">
          {o.lines.map((line) => (
            <li key={line.id}>
              {/* A sent order is changed in the ERP, not here, so its lines no longer open. */}
              <button
                type="button"
                className={`oi-line is-${line.state}`}
                disabled={locked}
                onClick={() => onLine(line)}
              >
                <span className="oi-qty oi-num">
                  {qtyText(line.qty, lang)}
                  <small>{UNITS[line.unit].short[lang]}</small>
                </span>
                {line.note ? (
                  <span className="oi-line-name has-note">
                    <span className="oi-clip">{lineName(line, lang)}</span>
                    <small className="oi-clip">{line.note}</small>
                  </span>
                ) : (
                  <span className="oi-line-name oi-clip">{lineName(line, lang)}</span>
                )}
                {line.state === "sure" && (
                  <>
                    <span className="oi-mono">{line.productId}</span>
                    <span className="oi-sure is-ready">
                      <span className="oi-dot" aria-hidden="true" />
                      {t("Sure")}
                    </span>
                  </>
                )}
                {line.state === "review" && <span className="oi-flag">{t("Review")}</span>}
                {line.state === "missing" && <span className="oi-flag is-missing">{t("Not found")}</span>}
              </button>
              {/* A line that needs a person is answered here, in one press, so the whole order is approved once at the end. */}
              {/* The product is known; what is not is how many: the customer counted in another unit than it is sold in. */}
              {!locked && line.state === "review" && line.options.length <= 1 && needsAmount(line) && (
                <div className="oi-ask is-review">
                  <span className="oi-ask-q">
                    {fill(t("How many {unit}?"), { unit: UNITS[product(line.productId)!.unit].short[lang] })}
                    <small>{fill(t("Read as: “{words}”"), { words: line.wrote ?? line.said[lang] })}</small>
                  </span>
                  <span className="oi-ask-a">
                    <button
                      type="button"
                      className="oi-btn is-small"
                      onClick={() => onAmount(line, product(line.productId)!.unit)}
                    >
                      <span className="oi-num">
                        {qtyText(line.qty, lang)} {UNITS[product(line.productId)!.unit].short[lang]}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="oi-btn is-small"
                      onClick={() => onAmount(line, line.unit)}
                    >
                      <span className="oi-num">
                        {fill(t("Keep {amount}"), {
                          amount: `${qtyText(line.qty, lang)} ${UNITS[line.unit].short[lang]}`,
                        })}
                      </span>
                    </button>
                    <button type="button" className="oi-btn is-small" onClick={() => onLine(line)}>
                      {t("Change…")}
                    </button>
                  </span>
                </div>
              )}
              {!locked && line.state !== "sure" && !(line.options.length <= 1 && needsAmount(line)) && (
                <div className={`oi-ask is-${line.state}`}>
                  <span className="oi-ask-q">
                    {line.state === "review" ? t("Which product?") : t("Not in your products.")}
                    {/* The message marks its own words; a line from a file says here what the file called it. */}
                    {line.state === "review" && o.emailId && o.attachment && line.from !== "message" && (
                      <small>
                        {fill(t("In the file: “{words}”"), { words: wordsOnly(line.said[lang]) })}
                      </small>
                    )}
                  </span>
                  <span className="oi-ask-a">
                    {line.options.slice(0, 2).map((opt) => (
                      <button
                        key={opt.productId}
                        type="button"
                        className="oi-btn is-small"
                        onClick={() => onPick(line, opt.productId)}
                      >
                        <span>
                          {product(opt.productId)?.name[lang]}
                          {/* An order typed in at the desk has no history behind its guesses. */}
                          {o.source !== "typed" && !o.emailId && (
                            <small>
                              {opt.times === 0
                                ? t("never ordered")
                                : opt.times === 1
                                  ? t("ordered once")
                                  : fill(t("ordered {n} times"), { n: opt.times })}
                            </small>
                          )}
                        </span>
                      </button>
                    ))}
                    <button type="button" className="oi-btn is-small" onClick={() => onLine(line)}>
                      {line.state === "review" ? t("Another…") : t("Choose a product")}
                    </button>
                    {line.state === "missing" && (
                      <button type="button" className="oi-btn is-small" onClick={() => onDrop(line)}>
                        {t("Leave it out")}
                      </button>
                    )}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>

        <hr className="oi-rule" />
        <h3>{t("Status")}</h3>
        <ol className="oi-trail">
          {steps.map((s) => (
            <li key={s.name} className={`is-${s.state}`}>
              <span className="oi-trail-mark" aria-hidden="true">
                <i>{s.state === "done" && <Icon name="check" size={9} stroke={3.6} />}</i>
              </span>
              <span className="oi-trail-text">
                <b>{s.name}</b>
                <span className="oi-sub oi-num">{s.sub}</span>
              </span>
            </li>
          ))}
        </ol>

        <hr className="oi-rule" />
        <h3>{t("Details")}</h3>
        <dl className="oi-facts">
          <div>
            <dt>{t("Delivery")}</dt>
            <dd className="oi-num">
              {w.weekday} {w.day} {w.month} · {w.time}
            </dd>
          </div>
          <div>
            <dt>{t("Customer")}</dt>
            <dd>
              {/* Until it is sent, a person can name the right customer if the match was wrong. */}
              {locked ? (
                o.customer.name[lang]
              ) : (
                <Picker
                  label={t("Change customer")}
                  heading={t("Change customer")}
                  searchLabel={t("Search")}
                  noneLabel={t("Nothing matches")}
                  value={o.customer.code}
                  unset={t("Choose a customer")}
                  onChange={onCustomer}
                  choices={[...customers]
                    .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang))
                    .map((c) => ({
                      value: c.code,
                      name: c.name[lang],
                      meta: c.code,
                      also: c.name[lang === "el" ? "en" : "el"],
                    }))}
                />
              )}
            </dd>
          </div>
          <div>
            <dt>{t("Customer code")}</dt>
            <dd className="oi-num">{o.customer.code === "?" ? "—" : o.customer.code}</dd>
          </div>
          {o.erpNo && (
            <div>
              <dt>{t("SoftOne order")}</dt>
              <dd className="oi-mono">{o.erpNo}</dd>
            </div>
          )}
        </dl>

        {!locked && <Discard key={o.id} t={t} why={why} onDiscard={onDiscard} />}
      </div>

      <footer className="oi-sheet-foot">
        <span
          className={nudged && open.length > 0 && !o.sent ? "oi-sub is-nudge" : "oi-sub"}
          aria-live="polite"
        >
          {o.sent
            ? t("Sent to SoftOne as a draft")
            : o.discarded
              ? ""
              : nudged && open.length > 0
                ? fill(
                    t(
                      open.length === 1 ? "{n} line still needs an answer" : "{n} lines still need an answer",
                    ),
                    {
                      n: open.length,
                    },
                  )
                : o.truckInMin !== undefined &&
                  fill(t("Truck leaves in {t}"), { t: duration(o.truckInMin, lang) })}
        </span>
        {o.discarded && (
          <span>
            <button type="button" className="oi-btn" onClick={onRestore}>
              <Icon name="up" />
              {t("Put back in the queue")}
            </button>
          </span>
        )}
        {!locked && n === 0 && <span className="oi-sub">{t("No lines could be read from this email.")}</span>}
        {!locked && n > 0 && (
          <span>
            <button type="button" className="oi-btn" onClick={() => onLine(open[0] ?? o.lines[0])}>
              <Icon name="pencil" />
              {t("Correct")}
            </button>
            <button type="button" className="oi-btn is-primary" disabled={sending} onClick={approve}>
              <Icon name="up" />
              {sending ? t("Sending…") : t("Approve and send")}
            </button>
          </span>
        )}
      </footer>
    </>
  );
}
