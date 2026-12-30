"use client";

// How orders get in (Viber and WhatsApp, email) and where they go (SoftOne).
// Nothing is connected yet: these screens say what each connection does and hold the place for it.
import { useCallback, useEffect, useState } from "react";
import qrcode from "qrcode-generator";
import type { T } from "@/lib/i18n";
import { LINK_CODE, LINK_QR, sample, UNITS, product } from "@/lib/app/data";
import { WA_CONTACT_NAME, WA_CONTACT_PATH, WA_NUMBER_SHOWN } from "@/lib/inbound/wa-contact";
import { PageHead, ViewLink, useApp } from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import { Logo, SourceTile, StatusBadge } from "@/components/app/parts";
import { copyText, fill, lineName, messageParts, qtyText, type Status } from "@/lib/app/logic";

/** A link as the pattern of dark squares that a phone's camera reads. */
function qrRows(text: string): string[] {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, y) =>
    Array.from({ length: n }, (_, x) => (qr.isDark(y, x) ? "1" : "0")).join(""),
  );
}

/** A phone number as a person reads it: "+30 698 456 2866". */
/** A phone number as people write it: Greek and British mobiles in their usual groups, others plainly. */
const phoneShown = (digits: string) =>
  /^30\d{10}$/.test(digits)
    ? `+30 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
    : /^44\d{10}$/.test(digits)
      ? `+44 ${digits.slice(2, 6)} ${digits.slice(6)}`
      : `+${digits}`;

type WaLink = {
  on: boolean;
  number: string;
  phones: string[];
  code?: string;
  link?: string;
  /** Set once the first answer is in, and once a code has been asked for: the page waits for both to settle. */
  known?: boolean;
  tried?: boolean;
};

/**
 * A signed-in person's WhatsApp link: the phones they have linked, and a fresh code to link one with. While the
 * page is open it keeps asking, so the moment the code is sent from a phone the page says so.
 */
function useWhatsApp(real: boolean) {
  const [wa, setWa] = useState<WaLink>({ on: false, number: "", phones: [] });
  const look = useCallback(async () => {
    try {
      const res = await fetch("/api/whatsapp/link", { cache: "no-store" });
      if (!res.ok) return setWa((had) => ({ ...had, known: true }));
      const got = (await res.json()) as WaLink;
      setWa((had) => ({ ...had, on: got.on, number: got.number, phones: got.phones ?? [], known: true }));
    } catch {
      // Asked again in a moment. The page stops waiting all the same.
      setWa((had) => ({ ...had, known: true }));
    }
  }, []);
  useEffect(() => {
    if (!real) return;
    void look();
    const again = setInterval(() => document.visibilityState === "visible" && void look(), 5000);
    return () => clearInterval(again);
  }, [real, look]);
  // One code for each visit to the page, asked for once WhatsApp is known to be set up.
  useEffect(() => {
    if (!wa.on || wa.code) return;
    let gone = false;
    void (async () => {
      try {
        const res = await fetch("/api/whatsapp/link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        if (gone) return;
        if (!res.ok) return setWa((had) => ({ ...had, tried: true }));
        const got = (await res.json()) as { code: string; link: string };
        setWa((had) => ({ ...had, code: got.code, link: got.link, tried: true }));
      } catch {
        // No code this time: the sample stays on screen.
        if (!gone) setWa((had) => ({ ...had, tried: true }));
      }
    })();
    return () => {
      gone = true;
    };
  }, [wa.on, wa.code]);
  const unlink = async (phone: string) => {
    try {
      await fetch("/api/whatsapp/link", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
    } finally {
      await look();
    }
  };
  return { ...wa, unlink };
}

export function Chat() {
  const { lang, t, say, soon, user, real } = useApp();
  const [copied, setCopied] = useState(false);
  const wa = useWhatsApp(real);
  // The contact code opens the card on the site this page is open on, so the card comes with its picture.
  const [site, setSite] = useState("https://useorderinbox.com");
  // Which phone this is, for the picture of what to tap. Unknown on a computer, and until the page is on screen.
  const [os, setOs] = useState<"ios" | "android" | null>(null);
  useEffect(() => {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) setOs("android");
    else if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) setOs("ios");
  }, []);
  useEffect(() => setSite(window.location.origin), []);
  // The real code, once there is one; until then, and in the open sample, the sample's.
  const live = Boolean(wa.on && wa.code && wa.link);
  const code = live ? wa.code! : LINK_CODE;
  // A signed-in person's page is drawn once, when what it has to say is known: whether WhatsApp is set up,
  // which phones are linked, and the code. Drawn sooner, it would change two or three times as each came in.
  const settled = !real || Boolean(wa.known && (!wa.on || wa.tried));
  const copy = async () => {
    if (await copyText(code)) {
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
        {settled && (
          <span className={`oi-badge ${wa.phones.length ? "is-ready" : "is-idle"}`}>
            <span className="oi-dot" aria-hidden="true" />
            {wa.phones.length ? t("Linked") : t("Not linked yet")}
          </span>
        )}
      </PageHead>
      <div className="oi-guide">
        <div className={settled ? "oi-guide-steps" : "oi-guide-steps is-waiting"} aria-busy={!settled}>
          {/* With WhatsApp set up, the first step is saving Order Inbox as a contact: a business that Meta has
              not verified shows as a bare number, and a saved contact is what a person then picks by name. */}
          {wa.on && (
            <section
              className={`oi-card oi-link-step${wa.phones.length ? "" : " is-now"}`}
              aria-labelledby="oi-link-0"
            >
              <i className="oi-num" aria-hidden="true">
                1
              </i>
              <div>
                <h2 id="oi-link-0">{t("Save Order Inbox as a contact")}</h2>
                <p className="oi-not-phone">
                  {t("Scan with your phone’s camera. The contact opens, ready to save.")}
                </p>
                <p className="oi-only-phone">{t("Tap the button. The contact opens, ready to save.")}</p>
                <div className="oi-qrs">
                  <div className="oi-qr-card oi-not-phone">
                    <Qr
                      rows={qrRows(`${site}${WA_CONTACT_PATH}`)}
                      label={t("QR code that saves Order Inbox as a contact")}
                    />
                  </div>
                  <div className="oi-contact">
                    <span className="oi-contact-who">
                      <Logo mark={18} />
                      <b>{WA_CONTACT_NAME}</b>
                    </span>
                    <span className="oi-sub oi-num">{WA_NUMBER_SHOWN}</span>
                    <span className="oi-sub">useorderinbox.com</span>
                    <a className="oi-btn is-small oi-only-phone" href={WA_CONTACT_PATH}>
                      {t("Save contact")}
                    </a>
                  </div>
                </div>
                {/* What to press once the contact opens, as a picture of the screen with the row to tap marked:
                    this is the part people miss, and without it the contact is looked at and never saved.
                    A phone shows its own kind; a computer, which cannot tell which phone will scan, shows both. */}
                <div className="oi-howto">
                  {(os ? [os] : (["ios", "android"] as const)).map((kind) => (
                    <div className="oi-howto-one" key={kind}>
                      <div className="oi-howto-phone" aria-hidden="true">
                        <span className="oi-howto-face">
                          <i />
                          <u />
                        </span>
                        <u />
                        <u className="is-short" />
                        <b>{kind === "ios" ? t("Create New Contact") : t("Save")}</b>
                        <u className="is-short" />
                      </div>
                      <div className="oi-howto-say">
                        <span className="oi-howto-os">{kind === "ios" ? "iPhone" : "Android"}</span>
                        <b>{kind === "ios" ? t("Tap “Create New Contact”") : t("Tap “Save”")}</b>
                        <p>
                          {kind === "ios"
                            ? t("First tap the banner that appears. Then this row, then “Done”.")
                            : t("First tap the link that appears. Then “Save”.")}
                        </p>
                      </div>
                    </div>
                  ))}
                  {os && (
                    <button
                      type="button"
                      className="oi-howto-swap"
                      onClick={() => setOs(os === "ios" ? "android" : "ios")}
                    >
                      {os === "ios"
                        ? t("Using Android? Show Android steps")
                        : t("Using an iPhone? Show iPhone steps")}
                    </button>
                  )}
                  <p>{t("Once it’s saved, you find Order Inbox by name when you forward.")}</p>
                </div>
              </div>
            </section>
          )}
          <section className={`oi-card oi-link-step${wa.on ? "" : " is-now"}`} aria-labelledby="oi-link-1">
            <i className="oi-num" aria-hidden="true">
              {wa.on ? 2 : 1}
            </i>
            <div>
              <h2 id="oi-link-1">{t("Open Order Inbox in the app you use")}</h2>
              {/* A code is for a second screen. On the phone itself the same link is a button. */}
              {wa.phones.map((phone) => (
                <p className="oi-code" key={phone}>
                  <span>{fill(t("WhatsApp is linked to {phone}."), { phone: phoneShown(phone) })}</span>
                  <button type="button" className="oi-btn is-small" onClick={() => void wa.unlink(phone)}>
                    {t("Remove")}
                  </button>
                </p>
              ))}
              <p className="oi-not-phone">
                {live
                  ? t(
                      "Scan the WhatsApp code with your phone. The chat opens with a code already written: press send, and your phone is linked.",
                    )
                  : t(
                      "Scan a code with your phone. The chat opens and your account is linked, with nothing to type.",
                    )}
              </p>
              <p className="oi-only-phone">
                {live
                  ? t(
                      "Tap WhatsApp. The chat opens with a code already written: press send, and your phone is linked.",
                    )
                  : t("Tap your app. The chat opens and your account is linked, with nothing to type.")}
              </p>
              <div className="oi-qrs">
                {(["viber", "whatsapp"] as const).map((app) => {
                  const name = app === "viber" ? "Viber" : "WhatsApp";
                  const mine = app === "whatsapp" && live;
                  // Viber is not open yet: its tile stays, so people know it is on its way, with nothing to scan.
                  const later = app === "viber";
                  return (
                    <div className={later ? "oi-qr-card is-soon" : "oi-qr-card"} key={app}>
                      <Qr
                        rows={mine ? qrRows(wa.link!) : LINK_QR[app]}
                        label={
                          later
                            ? fill(t("{app}: coming soon"), { app: name })
                            : fill(t("QR code that opens Order Inbox on {app}"), { app: name })
                        }
                      />
                      <span className="oi-qr-name">
                        <SourceTile source={app} />
                        {name}
                      </span>
                      {later ? (
                        <span className="oi-badge is-idle">{t("Coming soon")}</span>
                      ) : mine ? (
                        <a
                          className="oi-btn is-small oi-qr-open"
                          href={wa.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {fill(t("Open in {app}"), { app: name })}
                        </a>
                      ) : (
                        <button type="button" className="oi-btn is-small oi-qr-open" onClick={soon}>
                          {fill(t("Open in {app}"), { app: name })}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {!live && <span className="oi-sub">{t("Sample codes. They don’t open a chat yet.")}</span>}
              <details className="oi-fallback">
                <summary>{t("It didn’t open?")}</summary>
                <p>
                  {live
                    ? fill(t("Send this code on WhatsApp to {number}."), { number: wa.number })
                    : t("Open the chat with Order Inbox yourself and send this code.")}
                </p>
                <div className="oi-code">
                  <b className="oi-mono oi-num">{code}</b>
                  <button type="button" className="oi-btn is-small" onClick={copy}>
                    {copied ? t("Copied") : t("Copy")}
                  </button>
                </div>
              </details>
            </div>
          </section>
          <section className="oi-card oi-link-step" aria-labelledby="oi-link-2">
            <i className="oi-num" aria-hidden="true">
              {wa.on ? 3 : 2}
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

/** What linking an address came to, in words. */
export function linkSaid(result: string, email: string, t: T) {
  return result === "sent"
    ? fill(t("We sent a link to {email}. Open it to confirm the address."), { email })
    : result === "member"
      ? t("That is already a log-in address in your team.")
      : result === "yours"
        ? t("That address is already linked to you.")
        : result === "taken"
          ? t("That address is linked to a colleague.")
          : result === "wait"
            ? t("We sent a link a moment ago. Check that inbox, or try again in a minute.")
            : result === "many"
              ? t("You have too many addresses. Remove one first.")
              : result === "sample"
                ? fill(t("This is a sample, so no email is sent. With an account, a link goes to {email}."), {
                    email,
                  })
                : result === "bad"
                  ? t("Enter a valid email address")
                  : t("The email couldn’t be sent. Try again.");
}

export function Email() {
  const { lang, t, say, intake, real, held, linkAddress, setAside } = useApp();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState("");
  /** "This is my address" on a held email: a link is emailed to it, and the email comes in once it is clicked. */
  const mineToo = async (id: string, email: string) => {
    setBusy(id);
    const result = await linkAddress(email);
    setBusy("");
    say(linkSaid(result, email, t));
  };
  const aside = async (id: string) => {
    setBusy(id);
    const ok = await setAside(id);
    setBusy("");
    say(ok ? t("Email set aside") : t("That didn’t go through. Try again."));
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
                  ? t("Order emails your team sends here become orders. An email from anyone else is held.")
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
                <h2 id="oi-mail-3">{t("Forwarding from another address?")}</h2>
                <p>
                  {t(
                    "Your team’s log-in addresses work straight away. To forward from another one, add it in your settings and confirm it by email.",
                  )}
                </p>
                <div>
                  <ViewLink to="settings" className="oi-btn is-small">
                    {t("Open your settings")}
                  </ViewLink>
                </div>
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
                        onClick={() => mineToo(h.id, addressOf(h.from))}
                      >
                        {t("This is my address")}
                      </button>
                      <button
                        type="button"
                        className="oi-btn is-small"
                        disabled={busy === h.id}
                        onClick={() => aside(h.id)}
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
