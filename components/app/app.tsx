"use client";

// What every app screen shares: the orders, what a person can do with them, and a few small layout pieces.
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { BellKind } from "@/lib/app/feed";
import type { Lang, T } from "@/lib/i18n";
import type { Alias, Customer, Member, Order, Sample, Size, L, Role } from "@/lib/app/data";
import type { HeldEmail } from "@/lib/inbound/email";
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
  "settings",
  "help",
] as const;
export type View = (typeof VIEWS)[number];

export type App = {
  lang: Lang;
  t: T;
  view: View;
  /** Today's orders. Empty in a new workspace. */
  orders: Order[];
  /** Orders a person has discarded. Not in `orders`, so no list or count takes them in by accident. */
  discarded: Order[];
  /** False in a new workspace, before any customers, products or orders have come in. */
  loaded: boolean;
  /** Orders sent on earlier days. With today's sent orders they make up the Sent screen. */
  history: Order[];
  /** The customers of the supplier the sample describes. Empty in a new workspace. */
  customers: Customer[];
  /** The company whose desk this is and the address it forwards order emails to: the real ones when signed in. */
  /** The person at the desk: their first name and its first letter. */
  user: { name: L; initial: L };
  company: string;
  intake: string;
  /**
   * With accounts on. Orders may be emailed in by the team: from the address each person logs in with, and from
   * any other address they have confirmed as theirs (`addresses`, this person's own). An email from anyone
   * else is `held` until someone says the address is theirs or sets the email aside. `real` is false in the
   * open sample, where none of this applies.
   */
  real: boolean;
  held: HeldEmail[];
  addresses: { email: string; confirmed: boolean }[];
  /** Starts linking an address to this person. The answer is what happened: "sent", "taken", "wait" and so on. */
  linkAddress: (email: string) => Promise<string>;
  unlinkAddress: (email: string) => Promise<boolean>;
  setAside: (emailId: string) => Promise<boolean>;
  /**
   * The real team's actions, with accounts on; null in the open sample, where the Team screen changes only what is
   * on screen. `invite` answers what happened ("sent", "member", "wait", …); it is also how an invite is sent again.
   */
  teamDo: {
    canManage: boolean;
    /** Whether the team has been read from the server yet; `reload` reads it again after a failed first read. */
    state: "loading" | "ready" | "failed";
    reload: () => void;
    invite: (email: string, role: Role) => Promise<string>;
    setRole: (member: Member, role: Role) => Promise<boolean>;
    remove: (member: Member) => Promise<boolean>;
  } | null;
  /** The address this person logs in with: the sample's when accounts are off. */
  login: string;
  /** This screen in another language, and the app's own address in this one ("/app" or "/el/app"). */
  langHref: (lang: Lang) => string;
  home: string;
  /** The supplier the sample describes: its size, and what today's figures are set against. */
  sample: Sample;
  setSize: (size: Size) => void;
  /** Whether the sample is on show: without accounts, and for a demo company. Its size can then be chosen. */
  sampled: boolean;
  /** The kinds of notification this person has turned off, and how to change them. */
  bellOff: BellKind[];
  setBellOff: (off: BellKind[]) => void;
  /** Whether the company's own orders have been read yet; `readOrders` asks for them again after a failure. */
  ordersState: "loading" | "ready" | "failed";
  readOrders: () => void;
  /** The same day last week up to this time of day, which today's figures are set against. */
  lastWeek: { orders: number; sent: number; wait: number };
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
 * The box a list's rows sit in. It stays as tall as the fullest page of rows it has shown, so nothing on the
 * screen moves when a tab, the search or the pager swaps the rows: a shorter page leaves room under it.
 * An iPhone needs this more than most: it measures the page while the old rows are out and the new ones are
 * not yet in, and scrolls up to fit that shorter page. The height starts again when `of` changes (what is
 * listed) or the window's width does.
 */
export function Steady({ of, children }: { of: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const kept = useRef({ of, height: 0 });
  const measure = () => {
    const el = box.current;
    if (!el) return;
    // What the rows take up. The empty state is left out: it fills whatever height is being kept.
    const rows = Array.from(el.children)
      .filter((child) => !child.classList.contains("oi-empty"))
      .reduce((sum, child) => sum + child.getBoundingClientRect().height, 0);
    kept.current.height = Math.max(kept.current.height, rows);
    el.style.minHeight = kept.current.height ? `${kept.current.height}px` : "";
  };
  useLayoutEffect(() => {
    if (kept.current.of !== of) kept.current = { of, height: 0 };
    measure();
  });
  useEffect(() => {
    let width = window.innerWidth;
    const again = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      kept.current.height = 0;
      measure();
    };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);
  return (
    <div className="oi-steady" ref={box}>
      {children}
    </div>
  );
}

/**
 * Makes a change that swaps what sits under a control (a tab, the pager), and keeps that control where it
 * was on the screen. `Steady` already stops the page from getting shorter; this puts the page back if a
 * browser moves it all the same.
 */
export function still(control: Element, change: () => void) {
  const top = control.getBoundingClientRect().top;
  change();
  const put = () => {
    if (!control.isConnected) return;
    const moved = control.getBoundingClientRect().top - top;
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: "instant" });
  };
  requestAnimationFrame(() => {
    put();
    requestAnimationFrame(put);
  });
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
        onClick={(e) => still(e.currentTarget, () => setPage(at - 1))}
      >
        <Icon name="left" />
      </button>
      <button
        type="button"
        className="oi-iconbtn is-26"
        aria-label={t("Next page")}
        disabled={at >= pages - 1}
        onClick={(e) => still(e.currentTarget, () => setPage(at + 1))}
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
        // On a phone the keyboard comes up over the lower half of the screen, and the browser brings the box
        // only just above it, where its own bars cover it. Once the keyboard is up, the box is moved to the top
        // of what can be seen, with what it finds in view beneath it.
        onFocus={(e) => {
          if (!window.matchMedia("(pointer: coarse)").matches) return;
          const box = e.currentTarget;
          setTimeout(() => {
            if (document.activeElement !== box) return;
            const top = box.getBoundingClientRect().top - (window.visualViewport?.offsetTop ?? 0);
            if (Math.abs(top - 96) > 8) window.scrollBy({ top: top - 96, behavior: "smooth" });
          }, 380);
        }}
      />
    </label>
  );
}

const Bar = ({ w, h = 10, r }: { w: number | string; h?: number; r?: number }) => (
  <i className="oi-skel" style={{ width: w, height: h, ...(r ? { borderRadius: r } : {}) }} />
);

/**
 * What the screens made of orders show while the company's orders are being read: the outline of what is coming,
 * so nothing jumps when it arrives. `shape` is the dashboard (figures, charts, list) or a list screen. When the
 * read did not work, it says so and offers to try again.
 */
export function OrdersNotRead({ shape = "list" }: { shape?: "overview" | "list" }) {
  const { t, ordersState, readOrders } = useApp();
  if (ordersState === "failed")
    return (
      <section className="oi-card oi-queue is-reading">
        <Empty title={t("Couldn’t load your orders")} note={t("Check your connection and try again.")}>
          <button type="button" className="oi-btn" onClick={readOrders}>
            {t("Try again")}
          </button>
        </Empty>
      </section>
    );
  const list = (rows: number) => (
    <section className="oi-card oi-queue">
      <div className="oi-queue-head">
        <div className="oi-skel-col">
          <Bar w={130} h={14} />
          <Bar w={90} />
        </div>
        <Bar w="min(260px, 45%)" h={34} r={10} />
      </div>
      <ul className="oi-people is-loading">
        {Array.from({ length: rows }, (_, n) => (
          <li key={n} className="oi-person">
            <i className="oi-initial is-32" />
            <span className="oi-person-who">
              <b />
              <span />
            </span>
            <Bar w={64} h={22} r={11} />
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className="oi-reading" role="status" aria-busy="true" aria-label={t("Loading your orders")}>
      {shape === "overview" && (
        <>
          <div className="oi-kpis">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="oi-tray oi-kpi">
                <div className="oi-card">
                  <span className="oi-kpi-name">
                    <Bar w={28} h={28} r={9} />
                    <Bar w={92} />
                  </span>
                  <span className="oi-kpi-value">
                    <Bar w={64} h={26} />
                  </span>
                </div>
                <div className="oi-kpi-foot">
                  <Bar w={110} />
                </div>
              </div>
            ))}
          </div>
          <div className="oi-charts">
            <section className="oi-card oi-panel">
              <div className="oi-skel-col">
                <Bar w={140} h={14} />
                <Bar w={220} />
              </div>
              <Bar w="100%" h={190} r={12} />
            </section>
            <section className="oi-card oi-panel">
              <div className="oi-skel-col">
                <Bar w={110} h={14} />
                <Bar w={180} />
              </div>
              <Bar w={70} h={30} />
              <Bar w="100%" h={16} />
              <Bar w="70%" />
              <Bar w="55%" />
            </section>
          </div>
        </>
      )}
      {list(shape === "overview" ? 5 : 8)}
    </div>
  );
}

/**
 * How wide an element is on screen, in pixels, kept up to date as the screen or its column changes. 0 until it is
 * measured. Give the returned `ref` to the element.
 */
export function useWidth<E extends HTMLElement>(): [(el: E | null) => void, number] {
  // The element may arrive after the first paint (a list still loading), so it is held in state, not a ref.
  const [el, setEl] = useState<E | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const seen = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    seen.observe(el);
    return () => seen.disconnect();
  }, [el]);
  return [setEl, width];
}
