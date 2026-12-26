"use client";

// "Your settings": what one person sets for themselves, and what they need to know about their company's desk.
// A page of its own, so there is room for things that take more than a switch: the addresses a person
// forwards orders from, each confirmed by a link emailed to it.
import { useState } from "react";
import type { BellKind } from "@/lib/app/feed";
import { LANGS } from "@/lib/i18n";
import { SHAPES, SIZES } from "@/lib/app/data";
import { copyText, fill } from "@/lib/app/logic";
import { PageHead, ViewLink, useApp } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { linkSaid } from "@/components/app/Setup";

export function Settings() {
  const {
    lang,
    t,
    say,
    user,
    login,
    company,
    intake,
    real,
    addresses,
    linkAddress,
    unlinkAddress,
    sample,
    sampled,
    setSize,
    bellOff,
    setBellOff,
    langHref,
    home,
  } = useApp();
  const [adding, setAdding] = useState("");
  const [busy, setBusy] = useState("");
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState(false);
  /** Sends the confirmation link to an address: a new one, or again to one still waiting. */
  const link = async (email: string) => {
    setBusy(email);
    const result = await linkAddress(email);
    setBusy("");
    setSaid(linkSaid(result, email, t));
    return result === "sent" || result === "sample";
  };
  const copy = async () => {
    if (!(await copyText(intake))) return say(t("Select the address to copy it"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    say(t("Address copied"));
  };
  return (
    <>
      <PageHead
        title={t("Your settings")}
        note={t("What you set for yourself, and your company’s order desk.")}
      />
      <div className="oi-settings">
        <section className="oi-card oi-panel" aria-labelledby="oi-set-you">
          <div className="oi-panel-head">
            <h2 id="oi-set-you">{t("You")}</h2>
          </div>
          <dl className="oi-facts">
            <div>
              <dt>{t("Name")}</dt>
              <dd>{user.name[lang]}</dd>
            </div>
            <div>
              <dt>{t("Log-in email")}</dt>
              <dd className="oi-clip">{login}</dd>
            </div>
          </dl>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-set-from">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-set-from">{t("Addresses you forward orders from")}</h2>
              <span className="oi-sub">
                {t("Orders you email in from these addresses become orders. Anyone else’s email is held.")}
              </span>
            </div>
          </div>
          <ul className="oi-senders" aria-labelledby="oi-set-from">
            <li>
              <span className="oi-mono">{login}</span>
              <span className="oi-sub">{t("Log-in")}</span>
            </li>
            {addresses.map((a) => (
              <li key={a.email} className={a.confirmed ? undefined : "is-waiting"}>
                <span>
                  <span className="oi-mono">{a.email}</span>
                  {!a.confirmed && (
                    <span className="oi-sub">{t("Waiting for you to open the link we emailed")}</span>
                  )}
                </span>
                <span className="oi-held-do">
                  {!a.confirmed && (
                    <button
                      type="button"
                      className="oi-btn is-small"
                      disabled={busy === a.email}
                      onClick={() => link(a.email)}
                    >
                      {t("Send again")}
                    </button>
                  )}
                  <button
                    type="button"
                    className="oi-iconbtn is-28"
                    aria-label={fill(t("Remove {email}"), { email: a.email })}
                    disabled={busy === a.email}
                    onClick={async () => {
                      setBusy(a.email);
                      const ok = await unlinkAddress(a.email);
                      setBusy("");
                      setSaid("");
                      say(ok ? t("Address removed") : t("That didn’t go through. Try again."));
                    }}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <form
            className="oi-sender-add"
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const email = adding.trim().toLowerCase();
              if (email && (await link(email))) setAdding("");
            }}
          >
            <label className="oi-field">
              <input
                type="email"
                inputMode="email"
                value={adding}
                placeholder={t("Another address of yours")}
                aria-label={t("Another address of yours")}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={200}
                onChange={(e) => setAdding(e.target.value)}
              />
            </label>
            <button type="submit" className="oi-btn" disabled={busy !== "" || adding.trim() === ""}>
              {t("Send link")}
            </button>
          </form>
          <span className="oi-sub" role="status" aria-live="polite">
            {said ||
              t("We email a link to the address. Once you open it, orders you forward from there come in.")}
          </span>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-set-company">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-set-company">{t("Your company")}</h2>
              <span className="oi-sub">{company}</span>
            </div>
          </div>
          <span className="oi-label">{t("Order address")}</span>
          <div className="oi-address">
            <span className="oi-mono">{intake}</span>
            <button type="button" className="oi-btn is-small" onClick={copy}>
              {copied ? t("Copied") : t("Copy")}
            </button>
          </div>
          {!real && <span className="oi-sub">{t("Sample address. It reaches no one yet.")}</span>}
          <div className="oi-acts">
            <ViewLink to="team" className="oi-btn is-small">
              {t("Team")}
            </ViewLink>
            <ViewLink to="chat" className="oi-btn is-small">
              Viber · WhatsApp
            </ViewLink>
            <ViewLink to="email" className="oi-btn is-small">
              Email
            </ViewLink>
            <ViewLink to="softone" className="oi-btn is-small">
              SoftOne
            </ViewLink>
          </div>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-set-bell">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-set-bell">{t("Notifications")}</h2>
              <span className="oi-sub">
                {t("What the bell tells you about. Yours alone, on every device.")}
              </span>
            </div>
          </div>
          <ul className="oi-switches">
            {(
              [
                ["new", t("New orders"), t("Each order as it arrives.")],
                [
                  "ready",
                  t("Including ready orders"),
                  t("Off: only orders that need review or have a line not found."),
                ],
                ["overdue", t("Overdue orders"), t("Not sent, and the delivery time has passed.")],
                ["held", t("Emails held"), t("From a sender who is not on your team.")],
                ["sent", t("Orders a colleague sent"), t("To SoftOne.")],
                ["discarded", t("Orders a colleague discarded"), ""],
              ] as [BellKind, string, string][]
            ).map(([kind, name, note]) => {
              const on = !bellOff.includes(kind);
              // "Including ready orders" has nothing to act on while new orders are off altogether.
              const idle = kind === "ready" && bellOff.includes("new");
              return (
                <li key={kind} className={kind === "ready" ? "is-under" : undefined}>
                  <span>
                    <b id={`oi-bell-${kind}`}>{name}</b>
                    {note && <span className="oi-sub">{note}</span>}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    className="oi-switch"
                    aria-checked={on && !idle}
                    aria-labelledby={`oi-bell-${kind}`}
                    disabled={idle}
                    onClick={() => setBellOff(on ? [...bellOff, kind] : bellOff.filter((k) => k !== kind))}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="oi-card oi-panel" aria-labelledby="oi-set-lang">
          <div className="oi-panel-head">
            <h2 id="oi-set-lang">{t("Language")}</h2>
          </div>
          {/* Each language has its own address, so choosing one is a link. Each is named in its own language. */}
          <div className="oi-pair" role="group" aria-labelledby="oi-set-lang">
            {LANGS.map((l) => (
              <a
                key={l.lang}
                className="oi-option"
                href={langHref(l.lang)}
                lang={l.lang}
                hrefLang={l.lang}
                aria-current={l.lang === lang ? "true" : undefined}
              >
                <span>
                  <b>{l.name}</b>
                  <span className="oi-radio" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* For whoever is showing the prototype: the same screens with the figures of a smaller or larger supplier. */}
        {sampled && (
          <section className="oi-card oi-panel" aria-labelledby="oi-set-size">
            <div className="oi-panel-head">
              <div>
                <h2 id="oi-set-size">{t("Sample supplier")}</h2>
                <span className="oi-sub">
                  {t("The figures on every screen change to match. Today’s orders start again.")}
                </span>
              </div>
            </div>
            <div className="oi-options" role="group" aria-labelledby="oi-set-size">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="oi-option"
                  aria-pressed={s === sample.size}
                  aria-current={s === sample.size ? "true" : undefined}
                  onClick={() => setSize(s)}
                >
                  <span>
                    <b>{s === "small" ? t("Small") : s === "medium" ? t("Medium") : t("Large")}</b>
                    <span className="oi-radio" aria-hidden="true" />
                  </span>
                  <span className="oi-sub oi-num">
                    {t("About {a} orders a day · {b} customers · {c} products")
                      .replace("{a}", String(SHAPES[s].perDay))
                      .replace("{b}", String(SHAPES[s].customers))
                      .replace("{c}", SHAPES[s].products.toLocaleString(lang === "el" ? "el-GR" : "en-GB"))}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {real ? (
          <form method="post" action="/auth/signout">
            <button type="submit" className="oi-btn is-phone-wide">
              <Icon name="out" size={14} />
              {t("Log out")}
            </button>
          </form>
        ) : (
          <div>
            <a className="oi-btn is-phone-wide" href={`${home}/login`}>
              <Icon name="out" size={14} />
              {t("Log out")}
            </a>
          </div>
        )}
      </div>
    </>
  );
}
