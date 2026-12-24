"use client";

// What every app screen shares: the orders, what a person can do with them, and a few small layout pieces.
import { createContext, useContext, useState } from "react";
import type { Lang, T } from "@/lib/i18n";
import type { Alias, Customer, Member, Order, Sample, Size } from "@/lib/app/data";
import { fill } from "@/lib/app/logic";
import Icon, { type IconName } from "@/components/app/Icon";

/** The screens. Each has an address: /app for the overview, /app?view=queue and so on for the rest. */
export const VIEWS = [
  "overview",
  "queue",
  "sent",
  "customers",
  "products",
  "chat",
  "email",
  "softone",
  "team",
  "help",
] as const;
export type View = (typeof VIEWS)[number];

export type App = {
  lang: Lang;
  t: T;
  view: View;
  /** Today's orders. Empty in a new workspace. */
  orders: Order[];
  /** False in a new workspace, before any customers, products or orders have come in. */
  loaded: boolean;
  /** Orders sent on earlier days. With today's sent orders they make up the Sent screen. */
  history: Order[];
  /** The customers of the supplier the sample describes. Empty in a new workspace. */
  customers: Customer[];
  /** The supplier the sample describes: its size, and what today's figures are set against. */
  sample: Sample;
  setSize: (size: Size) => void;
  aliases: Alias[];
  count: { all: number; review: number; ready: number; sent: number };
  /** Ids of orders on their way to the ERP. */
  sending: string[];
  /** The one search text: it filters whichever list is on screen. */
  query: string;
  setQuery: (text: string) => void;
  open: (orderId: string) => void;
  openCustomer: (code: string) => void;
  /** "Today · 08:42" for today, "Mon 21 Dec" for an earlier day. */
  dayText: (iso: string) => string;
  sendAllReady: () => void;
  /** Approves one order and sends it to the ERP. */
  sendOne: (id: string) => void;
  loadSample: () => void;
  say: (text: string) => void;
  /** For controls whose screen does not exist yet. */
  soon: () => void;
  /** A filter kept in the address, such as "filter" on the order queue, so links and the trail can name it. */
  param: (name: string) => string | null;
  setParam: (name: string, value: string | null) => void;
  /** `params` carry a starting filter to the screen, such as { filter: "review" }. */
  href: (view: View, params?: Record<string, string>) => string;
  go: (view: View, params?: Record<string, string>) => void;
  /** Who works the order desk, invites included. */
  team: Member[];
  setTeam: (next: (now: Member[]) => Member[]) => void;
  /** Opens the form for an order typed in by hand. */
  newOrder: () => void;
};

export const AppContext = createContext<App | null>(null);
export function useApp() {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp is used outside Workspace");
  return app;
}

/** A link to another screen. It changes the address without loading the page again, so work in hand is kept. */
export function ViewLink({
  to,
  params,
  current,
  children,
  ...rest
}: {
  to: View;
  params?: Record<string, string>;
  /** Whether this link is the screen being shown. Worked out from the view unless said. */
  current?: boolean;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const { href, go, view } = useApp();
  return (
    <a
      {...rest}
      href={href(to, params)}
      aria-current={(current ?? view === to) ? "page" : undefined}
      onClick={(e) => {
        // Leave new-tab and new-window clicks to the browser.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        go(to, params);
      }}
    >
      {children}
    </a>
  );
}

export function PageHead({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="oi-head">
      <div>
        <h1>{title}</h1>
        <p>{note}</p>
      </div>
      {children && <div className="oi-actions">{children}</div>}
    </div>
  );
}

/** "Send 12 ready": approves nothing new, it sends the orders a person has already checked. */
export function SendReady() {
  const { t, count, sending, sendAllReady } = useApp();
  if (count.ready === 0) return null;
  return (
    <button type="button" className="oi-btn is-ink" disabled={sending.length > 0} onClick={sendAllReady}>
      <Icon name="up" />
      {sending.length > 0 ? t("Sending…") : fill(t("Send {n} ready"), { n: count.ready })}
    </button>
  );
}

/** Says a list is empty, and what would fill it. */
export function Empty({
  icon,
  title,
  note,
  children,
}: {
  icon?: IconName;
  title: string;
  note: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="oi-empty">
      {icon && (
        <span className="oi-tile is-32 g-blue" aria-hidden="true">
          <Icon name={icon} size={17} stroke={2.2} />
        </span>
      )}
      <b>{title}</b>
      <span className="oi-sub">{note}</span>
      {children}
    </div>
  );
}

/**
 * Splits a list into pages. Going back to the first page when `resetOn` changes (the search text, a filter)
 * is worked out here, so no screen has to remember to do it.
 */
export function usePages<V>(list: V[], perPage: number, resetOn = "") {
  const [state, setState] = useState({ page: 0, key: resetOn });
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const at = Math.min(state.key === resetOn ? state.page : 0, pages - 1);
  return {
    rows: list.slice(at * perPage, at * perPage + perPage),
    at,
    pages,
    setPage: (page: number) => setState({ page, key: resetOn }),
  };
}

export function Pager({
  at,
  pages,
  setPage,
}: {
  at: number;
  pages: number;
  setPage: (page: number) => void;
}) {
  const { t } = useApp();
  return (
    <span className="oi-pager">
      <span className="oi-sub oi-num">
        <span className="oi-foot-wide">{fill(t("Page {a} of {b}"), { a: at + 1, b: pages })}</span>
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
  );
}

/** The search box of a list. It shows and changes the same text as the search in the top bar. */
export function ListSearch({ label }: { label: string }) {
  const { query, setQuery } = useApp();
  return (
    <label className="oi-field">
      <Icon name="search" />
      <input
        type="search"
        data-list-search=""
        value={query}
        placeholder={label}
        aria-label={label}
        onChange={(e) => setQuery(e.target.value)}
      />
    </label>
  );
}
