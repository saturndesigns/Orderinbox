"use client";

// How orders get in (Viber and WhatsApp, email) and where they go (SoftOne).
// Nothing is connected yet: these screens say what each connection does and hold the place for it.
import { useState } from "react";
import { INTAKE_EMAIL, LINK_CODE, type Order } from "@/lib/app/data";
import { PageHead, useApp } from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import OrderList from "@/components/app/OrderList";

const fromChat = (o: Order) => o.source === "viber" || o.source === "whatsapp" || o.via !== undefined;
const fromEmail = (o: Order) => o.source === "email";

export function Chat() {
  const { t } = useApp();
  return (
    <>
      <PageHead
        title={t("Viber and WhatsApp")}
        note={t("Customers keep writing to you. You forward their order to Order Inbox.")}
      />
      <div className="oi-split">
        <section className="oi-card oi-panel" aria-labelledby="oi-link-title">
          <div className="oi-panel-head">
            <h2 id="oi-link-title">{t("Link your account")}</h2>
            <span className="oi-badge is-idle">
              <span className="oi-dot" aria-hidden="true" />
              {t("Not linked")}
            </span>
          </div>
          <ol className="oi-howto">
            <li>
              <i className="oi-num">1</i>
              <span>{t("Add the Order Inbox contact on Viber or WhatsApp.")}</span>
            </li>
            <li>
              <i className="oi-num">2</i>
              <span>
                {t("Send it your code, once.")}
                <span className="oi-code">
                  <span className="oi-sub">{t("Your code")}</span>
                  <b className="oi-mono oi-num">{LINK_CODE}</b>
                </span>
              </span>
            </li>
            <li>
              <i className="oi-num">3</i>
              <span>{t("Forward a customer’s order. It lands here under your name.")}</span>
            </li>
          </ol>
        </section>
        <Notes
          points={[
            [
              "alert",
              t(
                "Viber removes the sender when you forward. Type the customer’s name with the message, or confirm the suggestion here.",
              ),
            ],
            ["clock", t("An order waits on your phone until you forward it.")],
          ]}
        />
      </div>
      <OrderList title={t("Today on Viber and WhatsApp")} perPage={5} only={fromChat} />
    </>
  );
}

export function Email() {
  const { t, say } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INTAKE_EMAIL);
      // The button itself answers, where the person is looking; the message is for screen readers too.
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      say(t("Address copied"));
    } catch {
      // No clipboard here (an old browser, or the page is not allowed): the address is on screen to select.
      say(t("Select the address to copy it"));
    }
  };
  return (
    <>
      <PageHead title="Email" note={t("Forward order emails to your own Order Inbox address.")} />
      <div className="oi-split">
        <section className="oi-card oi-panel" aria-labelledby="oi-address-title">
          <div className="oi-panel-head">
            <h2 id="oi-address-title">{t("Your address")}</h2>
            <span className="oi-badge is-idle">
              <span className="oi-dot" aria-hidden="true" />
              {t("Sample")}
            </span>
          </div>
          <div className="oi-address">
            <span className="oi-mono">{INTAKE_EMAIL}</span>
            <button type="button" className="oi-btn is-small" onClick={copy}>
              {copied ? t("Copied") : t("Copy")}
            </button>
          </div>
          <p>{t("Forward an order email here, or set your mailbox to forward them all.")}</p>
        </section>
        <Notes
          points={[
            ["check", t("The customer is recognised from the original sender.")],
            ["check", t("Attached PDFs and photos are read too.")],
          ]}
        />
      </div>
      <OrderList title={t("Today by email")} perPage={5} only={fromEmail} />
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
