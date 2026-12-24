"use client";

// How orders get in (Viber and WhatsApp, email) and where they go (SoftOne).
// Nothing is connected yet: these screens say what each connection does and hold the place for it.
import { useState } from "react";
import { LINK_CODE, LINK_QR, sample, UNITS, product } from "@/lib/app/data";
import { PageHead, ViewLink, useApp } from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import { Logo, SourceTile, StatusBadge } from "@/components/app/parts";
import { copyText, fill, lineName, messageParts, qtyText, type Status } from "@/lib/app/logic";

export function Chat() {
  const { lang, t, say, soon, user } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyText(LINK_CODE)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      say(t("Code copied"));
    } else {
      say(t("Select the code to copy it"));
    }
  };
  return (
    <>
      <PageHead
        title={t("Viber and WhatsApp")}
        note={t("Customers keep writing to you. You forward their order to Order Inbox.")}
      >
        <span className="oi-badge is-idle">
          <span className="oi-dot" aria-hidden="true" />
          {t("Not linked yet")}
        </span>
      </PageHead>
      <div className="oi-guide">
        <div className="oi-guide-steps">
          <section className="oi-card oi-link-step is-now" aria-labelledby="oi-link-1">
            <i className="oi-num" aria-hidden="true">
              1
            </i>
            <div>
              <h2 id="oi-link-1">{t("Open Order Inbox in the app you use")}</h2>
              {/* A code is for a second screen. On the phone itself the same link is a button. */}
              <p className="oi-not-phone">
                {t(
                  "Scan a code with your phone. The chat opens and your account is linked, with nothing to type.",
                )}
              </p>
              <p className="oi-only-phone">
                {t("Tap your app. The chat opens and your account is linked, with nothing to type.")}
              </p>
              <div className="oi-qrs">
                {(["viber", "whatsapp"] as const).map((app) => {
                  const name = app === "viber" ? "Viber" : "WhatsApp";
                  return (
                    <div className="oi-qr-card" key={app}>
                      <Qr
                        rows={LINK_QR[app]}
                        label={fill(t("QR code that opens Order Inbox on {app}"), { app: name })}
                      />
                      <span className="oi-qr-name">
                        <SourceTile source={app} />
                        {name}
                      </span>
                      <button type="button" className="oi-btn is-small oi-qr-open" onClick={soon}>
                        {fill(t("Open in {app}"), { app: name })}
                      </button>
                    </div>
                  );
                })}
              </div>
              <span className="oi-sub">{t("Sample codes. They don’t open a chat yet.")}</span>
              <details className="oi-fallback">
                <summary>{t("It didn’t open?")}</summary>
                <p>{t("Open the chat with Order Inbox yourself and send this code.")}</p>
                <div className="oi-code">
                  <b className="oi-mono oi-num">{LINK_CODE}</b>
                  <button type="button" className="oi-btn is-small" onClick={copy}>
                    {copied ? t("Copied") : t("Copy")}
                  </button>
                </div>
              </details>
            </div>
          </section>
          <section className="oi-card oi-link-step" aria-labelledby="oi-link-2">
            <i className="oi-num" aria-hidden="true">
              2
            </i>
            <div>
              <h2 id="oi-link-2">{t("Forward a customer’s order")}</h2>
              <p>
                {t(
                  "Press and hold the message, choose Forward and pick Order Inbox. The order lands here under your name.",
                )}
              </p>
            </div>
          </section>
          <Notes
            points={[
              [
                "check",
                t(
                  "Photos of handwritten orders can be forwarded on both apps. Voice notes can be forwarded on WhatsApp.",
                ),
              ],
              [
                "check",
                t(
                  "A forwarded message does not say who wrote it, so Order Inbox suggests the customer and you confirm.",
                ),
              ],
              ["check", t("Nothing reaches SoftOne until someone approves the order.")],
            ]}
          />
        </div>

        {/* What the chat looks like once the account is linked. A picture of it, so nothing in it can be pressed. */}
        <figure className="oi-phone">
          <figcaption>
            <Logo mark={14} />
            <span>
              <b>Order Inbox</b>
              <span className="oi-sub">{t("An example of the chat")}</span>
            </span>
          </figcaption>
          <div className="oi-chat">
            <span className="oi-chat-day">{t("Today")}</span>
            <p className="oi-msg">
              {fill(t("Hello {name}. Your account is linked. Forward me an order whenever you like."), {
                name: user.name[lang],
              })}
            </p>
            {/* Customers write in Greek, so the forwarded message is the same in both languages. */}
            <p className="oi-msg is-mine" lang="el">
              <span className="oi-msg-fw" lang={lang}>
                {t("Forwarded")}
              </span>
              Καλημέρα, για αύριο 10 κιλά ντομάτες, 2 κιβώτια λεμόνια και φέτα όπως πάντα
            </p>
            <div className="oi-msg">
              <b>
                {fill(t("Is this from {customer}?"), { customer: sample("medium").customers[0].name[lang] })}
              </b>
              <span className="oi-msg-btns" aria-hidden="true">
                <span>{t("Yes")}</span>
                <span>{t("Someone else")}</span>
              </span>
            </div>
            <div className="oi-msg">
              <b>{t("Order ready to review")}</b>
              {(
                [
                  ["TOM-0011", `10 ${UNITS.kg.short[lang]}`],
                  ["LEM-0007", `2 ${UNITS.cs.short[lang]}`],
                  ["FET-0042", "?"],
                ] as const
              ).map(([id, qty]) => (
                <span className="oi-msg-row" key={id}>
                  <span>{product(id)!.name[lang]}</span>
                  <span className="oi-num">{qty}</span>
                </span>
              ))}
              <span className="oi-sub">{fill(t("{n} line needs you"), { n: 1 })}</span>
            </div>
          </div>
        </figure>
      </div>
    </>
  );
}

/** A link code, drawn from its pattern of dark squares. */
function Qr({ rows, label }: { rows: string[]; label: string }) {
  const d = rows
    .map((row, y) => [...row].map((c, x) => (c === "1" ? `M${x} ${y}h1v1h-1z` : "")).join(""))
    .join("");
  const side = rows.length + 4;
  return (
    <svg
      className="oi-qr"
      viewBox={`-2 -2 ${side} ${side}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

export function Email() {
  const { lang, t, say, intake, real, senders, held, allowSender, removeSender, setAside, dayText } =
    useApp();
  const [copied, setCopied] = useState(false);
  const [adding, setAdding] = useState("");
  const [busy, setBusy] = useState("");
  /** Runs one change to the list, with its button waiting meanwhile, and says so when it did not go through. */
  const change = async (key: string, run: () => Promise<boolean>, done: string) => {
    setBusy(key);
    const ok = await run();
    setBusy("");
    say(ok ? done : t("That didn’t go through. Try again."));
    return ok;
  };
  // When a held email really arrived, on this device's clock: these are real emails, not the sample's day.
  const arrived = (iso: string) =>
    new Date(iso).toLocaleString(lang === "el" ? "el-GR" : "en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  const addressOf = (from: string) => (/<([^<>]+)>/.exec(from)?.[1] ?? from).trim().toLowerCase();
  const nameOf = (from: string) =>
    from
      .replace(/<[^>]*>/g, "")
      .replace(/["']/g, "")
      .trim();
  const copy = async () => {
    if (await copyText(intake)) {
      // The button itself answers, where the person is looking; the message is for screen readers too.
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      say(t("Address copied"));
    } else {
      // Neither way of copying worked here, which is rare: the address is on screen to select.
      say(t("Select the address to copy it"));
    }
  };
  // One of the day's sample orders that came by email, shown as the email it was and the order it became.
  const shown = sample("medium").orders.find((o) => o.id === "ORD-2238")!;
  return (
    <>
      <PageHead title="Email" note={t("Forward order emails to your own Order Inbox address.")} />
      <div className="oi-guide">
        <div className="oi-guide-steps">
          <section className="oi-card oi-link-step is-now" aria-labelledby="oi-mail-1">
            <i className="oi-num" aria-hidden="true">
              1
            </i>
            <div>
              <h2 id="oi-mail-1">{t("Copy your Order Inbox address")}</h2>
              <p>
                {real
                  ? t("Order emails sent here by your team, or by a sender you allow, become orders.")
                  : t("Every order email that reaches this address becomes an order here.")}
              </p>
              <div className="oi-address">
                <span className="oi-mono">{intake}</span>
                <button type="button" className="oi-btn is-small" onClick={copy}>
                  {copied ? t("Copied") : t("Copy")}
                </button>
              </div>
              {!real && <span className="oi-sub">{t("Sample address. It reaches no one yet.")}</span>}
            </div>
          </section>
          <section className="oi-card oi-link-step" aria-labelledby="oi-mail-2">
            <i className="oi-num" aria-hidden="true">
              2
            </i>
            <div>
              <h2 id="oi-mail-2">{t("Forward an order email")}</h2>
              <p>{t("Forward an order email here, or set your mailbox to forward them all.")}</p>
            </div>
          </section>
          {real && (
            <section className="oi-card oi-link-step" aria-labelledby="oi-mail-3">
              <i className="oi-num" aria-hidden="true">
                3
              </i>
              <div>
                <h2 id="oi-mail-3">{t("Who can send orders")}</h2>
                <p>
                  {t(
                    "Only emails from these addresses become orders. An email from anyone else is held until you decide.",
                  )}
                </p>
                <ul className="oi-senders">
                  {senders.team.map((email) => (
                    <li key={email}>
                      <span className="oi-mono">{email}</span>
                      <span className="oi-sub">{t("Team")}</span>
                    </li>
                  ))}
                  {senders.senders.map((email) => (
                    <li key={email}>
                      <span className="oi-mono">{email}</span>
                      <button
                        type="button"
                        className="oi-btn is-small"
                        disabled={busy === email}
                        onClick={() => change(email, () => removeSender(email), t("Sender removed"))}
                      >
                        {t("Remove")}
                      </button>
                    </li>
                  ))}
                </ul>
                <form
                  className="oi-sender-add"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const email = adding.trim().toLowerCase();
                    if (!email) return;
                    if (await change("add", () => allowSender(email), t("Sender allowed"))) setAdding("");
                  }}
                >
                  <label className="oi-field">
                    <input
                      type="email"
                      required
                      value={adding}
                      placeholder={t("name@company.gr")}
                      aria-label={t("Email address to allow")}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      onChange={(e) => setAdding(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="oi-btn is-small" disabled={busy === "add"}>
                    {t("Allow")}
                  </button>
                </form>
              </div>
            </section>
          )}
          {real && held.length > 0 && (
            <section className="oi-card oi-panel" aria-labelledby="oi-mail-held">
              <div className="oi-panel-head">
                <h2 id="oi-mail-held">
                  {held.length === 1 ? t("1 email held") : fill(t("{n} emails held"), { n: held.length })}
                </h2>
              </div>
              <ul className="oi-held">
                {held.map((h) => (
                  <li key={h.id}>
                    <span>
                      <b className="oi-clip">{nameOf(h.from) || addressOf(h.from)}</b>
                      <span className="oi-sub oi-clip">{addressOf(h.from)}</span>
                      <span className="oi-sub oi-clip">
                        {h.subject || t("No subject")} · {arrived(h.at)}
                      </span>
                    </span>
                    <span className="oi-held-do">
                      <button
                        type="button"
                        className="oi-btn is-small is-ink"
                        disabled={busy === h.id}
                        onClick={() =>
                          change(h.id, () => allowSender(addressOf(h.from)), t("Sender allowed"))
                        }
                      >
                        {t("Allow sender")}
                      </button>
                      <button
                        type="button"
                        className="oi-btn is-small"
                        disabled={busy === h.id}
                        onClick={() => change(h.id, () => setAside(h.id), t("Email set aside"))}
                      >
                        {t("Set aside")}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Notes
            points={[
              ["check", t("The customer is recognised from the original sender.")],
              [
                "check",
                real
                  ? t("Attached Excel and CSV files are read. PDFs and photos stay with the order.")
                  : t("Attached Excel files, PDFs and photos are read too."),
              ],
              ["check", t("Nothing reaches SoftOne until someone approves the order.")],
            ]}
          />
        </div>

        {/* The same picture as on the chat page: what arrives, and the order it turns into. */}
        <figure className="oi-phone">
          <figcaption>
            <Logo mark={14} />
            <span>
              <b>Order Inbox</b>
              <span className="oi-sub">{t("An example of an email")}</span>
            </span>
          </figcaption>
          <div className="oi-chat">
            <div className="oi-mail">
              <span>
                <span className="oi-sub">{t("From")}</span>
                {shown.customer.name[lang]}
              </span>
              <span>
                <span className="oi-sub">{t("To")}</span>
                <span className="oi-mono">{intake}</span>
              </span>
              <b>{t("Order for tomorrow")}</b>
              <p>
                {messageParts(shown, lang)
                  .map((part) => part.text)
                  .join("")}
              </p>
            </div>
            <div className="oi-msg is-wide">
              <b>{t("Order ready to send")}</b>
              {shown.lines.map((line) => (
                <span className="oi-msg-row" key={line.id}>
                  <span>{lineName(line, lang)}</span>
                  <span className="oi-num">
                    {qtyText(line.qty, lang)} {UNITS[line.unit].short[lang]}
                  </span>
                </span>
              ))}
              <span className="oi-sub">{shown.customer.name[lang]}</span>
            </div>
          </div>
        </figure>
      </div>
    </>
  );
}

export function SoftOne() {
  const { t, soon } = useApp();
  return (
    <>
      <PageHead
        title="SoftOne"
        note={t("Where customers and products come from, and where approved orders go.")}
      />
      <section className="oi-card oi-panel oi-solo" aria-labelledby="oi-erp-title">
        <div className="oi-panel-head">
          <h2 id="oi-erp-title">{t("Connection")}</h2>
          <span className="oi-badge is-idle">
            <span className="oi-dot" aria-hidden="true" />
            {t("Not connected")}
          </span>
        </div>
        <p>
          {t(
            "Connect with a SoftOne web account. Order Inbox then reads your customers and products every 15 minutes, and writes approved orders as drafts.",
          )}
        </p>
        <span className="oi-step-actions">
          <button type="button" className="oi-btn is-ink" onClick={soon}>
            {t("Connect SoftOne")}
          </button>
          <button type="button" className="oi-btn" onClick={soon}>
            {t("Import a file")}
          </button>
        </span>
      </section>
      <div className="oi-thirds">
        <Notes
          title={t("What it reads")}
          points={[
            ["check", t("Customer codes and names")],
            ["check", t("Phone numbers and emails, to recognise who is ordering")],
            ["check", t("Branch codes")],
            ["check", t("Products, codes and units")],
          ]}
        />
        <Notes
          title={t("What it leaves alone")}
          points={[
            ["close", t("Street addresses and tax details")],
            ["close", t("Balances and payment history")],
          ]}
        />
        <Notes
          title={t("What it writes")}
          points={[["up", t("Draft sales orders, only after a person approves them")]]}
        />
      </div>
    </>
  );
}

/** How the product works, in a few lines, with a way into each screen it talks about. */
export function Help() {
  const { t } = useApp();
  const meanings: [Status, string][] = [
    ["review", t("A line was not clear. Someone picks the product or checks the quantity.")],
    ["missing", t("A product was not found in your list. Someone picks it, or removes the line.")],
    ["ready", t("Every line matched. It waits for someone to approve and send it.")],
    ["sent", t("Approved and written to SoftOne. From here it is changed in SoftOne.")],
  ];
  return (
    <>
      <PageHead title={t("Help")} note={t("How Order Inbox works, in short.")} />
      <div className="oi-thirds">
        <section className="oi-card oi-panel" aria-labelledby="oi-help-1">
          <h2 id="oi-help-1">{t("1. Orders come in")}</h2>
          <p>
            {t(
              "Forward a customer’s message from Viber or WhatsApp, or forward their email. Order Inbox reads it and builds the order.",
            )}
          </p>
          <span className="oi-step-actions">
            <ViewLink to="chat" className="oi-btn">
              Viber · WhatsApp
            </ViewLink>
            <ViewLink to="email" className="oi-btn">
              Email
            </ViewLink>
          </span>
        </section>
        <section className="oi-card oi-panel" aria-labelledby="oi-help-2">
          <h2 id="oi-help-2">{t("2. Someone checks them")}</h2>
          <p>
            {t(
              "Open an order to see the message beside its lines. Fix any line that is marked, then approve the order.",
            )}
          </p>
          <span className="oi-step-actions">
            <ViewLink to="queue" className="oi-btn">
              {t("Order queue")}
            </ViewLink>
          </span>
        </section>
        <section className="oi-card oi-panel" aria-labelledby="oi-help-3">
          <h2 id="oi-help-3">{t("3. They go to SoftOne")}</h2>
          <p>
            {t("An approved order is written to SoftOne. Nothing is sent without a person approving it.")}
          </p>
          <span className="oi-step-actions">
            <ViewLink to="sent" className="oi-btn">
              {t("Sent")}
            </ViewLink>
            <ViewLink to="softone" className="oi-btn">
              SoftOne
            </ViewLink>
          </span>
        </section>
      </div>
      <section className="oi-card oi-panel oi-solo" aria-labelledby="oi-help-status">
        <h2 id="oi-help-status">{t("What each status means")}</h2>
        <ul className="oi-meanings">
          {meanings.map(([status, text]) => (
            <li key={status}>
              <StatusBadge status={status} t={t} wording="long" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** A short list of things worth knowing, each with an icon. */
function Notes({ title, points }: { title?: string; points: [IconName, string][] }) {
  const { t } = useApp();
  return (
    <section className="oi-card oi-panel" aria-label={title ?? t("Good to know")}>
      <div className="oi-panel-head">
        <h2>{title ?? t("Good to know")}</h2>
      </div>
      <ul className="oi-notes">
        {points.map(([icon, text]) => (
          <li key={text}>
            <span className={`oi-note-icon is-${icon}`} aria-hidden="true">
              <Icon name={icon} size={12} stroke={2.6} />
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
