// Small pieces the app screens share: the logo tile, channel tiles, status badges and the date tile.
import type { Lang, T } from "@/lib/i18n";
import type { Order, Source } from "@/lib/app/data";
import { when, type Status } from "@/lib/app/logic";
import Icon, { type IconName } from "@/components/app/Icon";
import { Mark } from "@/components/Mark";

export function Logo({ mark = 13 }: { mark?: number }) {
  return (
    <span className="oi-logo" aria-hidden="true">
      <Mark size={mark} />
    </span>
  );
}

/** How an order arrived, for the line under its name: the channel, and the file type when it came as an attached sheet. */
export const sourceOf = (o: Order, t: T) =>
  o.attachment
    ? `${sourceName(o.source, t)} · ${o.attachment.kind === "sheet" ? "Excel" : o.attachment.kind === "pdf" ? "PDF" : o.attachment.kind === "audio" ? t("Voice note") : t("Photo")}`
    : sourceName(o.source, t);

/** A channel's name, as shown beside its tile. */
export function sourceName(source: Source, t: T) {
  return {
    viber: "Viber",
    whatsapp: "WhatsApp",
    email: "Email",
    voice: t("Voice note"),
    photo: t("Photo"),
    typed: t("Typed in"),
  }[source];
}

const BRAND: Partial<Record<Source, string>> = {
  viber: "/brand/viber.svg",
  whatsapp: "/brand/whatsapp.svg",
  email: "/brand/gmail.svg",
};
const DRAWN: Partial<Record<Source, { icon: IconName; tone: string }>> = {
  voice: { icon: "mic", tone: "g-teal" },
  photo: { icon: "image", tone: "g-amber" },
  typed: { icon: "pencil", tone: "g-ink" },
};

/** A channel is its logo where it has one, or an icon on a gradient tile. The name is always written beside it. */
export function SourceTile({ source, large = false }: { source: Source; large?: boolean }) {
  const size = large ? " is-32" : "";
  const src = BRAND[source];
  if (src)
    return (
      <span className={`oi-tile${size}`} aria-hidden="true">
        <img src={src} alt="" width={large ? 32 : 26} height={large ? 32 : 26} />
      </span>
    );
  const d = DRAWN[source]!;
  return (
    <span className={`oi-tile ${d.tone}${size}`} aria-hidden="true">
      <Icon name={d.icon} size={large ? 17 : 14} stroke={2.2} />
    </span>
  );
}

/**
 * A status, in words and colour. "Needs review" is long, so `wording` picks how it is written:
 * short ("Review"), long, or auto (long on wide screens, short where the list is narrow).
 */
export function StatusBadge({
  status,
  t,
  wording = "short",
}: {
  status: Status;
  t: T;
  wording?: "short" | "long" | "auto";
}) {
  const short = {
    review: t("Review"),
    missing: t("Not found"),
    ready: t("Ready"),
    sent: t("Sent", "status"),
    discarded: t("Discarded", "status"),
  }[status];
  const long = status === "review" ? t("Needs review") : short;
  return (
    <span className={`oi-badge is-${status}`}>
      <span className="oi-dot" aria-hidden="true" />
      {wording === "auto" && long !== short ? (
        <>
          <span className="oi-long">{long}</span>
          <span className="oi-short">{short}</span>
        </>
      ) : wording === "long" ? (
        long
      ) : (
        short
      )}
    </span>
  );
}

export function DayTile({ order, lang }: { order: Order; lang: Lang }) {
  const w = when(order.delivery, lang);
  return (
    <span className="oi-day" aria-hidden="true">
      <b className="oi-num">{w.day}</b>
      <span>{lang === "el" ? w.month : w.month.toUpperCase()}</span>
    </span>
  );
}
