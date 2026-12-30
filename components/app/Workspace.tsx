"use client";

// The app: its menus and bars, the screen chosen by the address, and the panels that open over it.
// It runs on the sample data in lib/app/data.ts. Each change a person makes (confirming a product, approving,
// sending) is one of the functions below, which is where calls to the back end will go.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/app/el";
import {
  NEXT_ERP_NO,
  NOW,
  COMPANY,
  INTAKE_EMAIL,
  PRODUCTS,
  SIZES,
  TEAM,
  USER,
  erpNumber,
  sample as sampleFor,
  type Size,
  type Alias,
  type Line,
  type Member,
  type Order,
  type Role,
} from "@/lib/app/data";
import { sampleAt } from "@/lib/app/demo";
import { deskTimeOf, now as deskNow, runOnRealTime, todayIs } from "@/lib/app/clock";
import { BELL_KINDS, feedOf, isUnread, wanted, type BellKind, type FeedItem } from "@/lib/app/feed";
import {
  EMAIL,
  cameAt,
  dayOf,
  fill,
  lastWeekByNow,
  needsAmount,
  needsYou,
  orderFromEmail,
  sinceText,
  statusOf,
  when,
  wordsOnly,
} from "@/lib/app/logic";
import type { HeldEmail, InboundAnswer } from "@/lib/inbound/email";
import { canon, renumber, type Claimed, type KeptOrder } from "@/lib/app/keep";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import {
  AppContext,
  OrdersNotRead,
  PageHead,
  SendReady,
  VIEWS,
  ViewLink,
  type App,
  type View,
} from "@/components/app/app";
import Icon, { type IconName } from "@/components/app/Icon";
import { Customers, Products } from "@/components/app/Lists";
import CustomerDrawer from "@/components/app/CustomerDrawer";
import MatchDialog, { type Choice } from "@/components/app/MatchDialog";
import NewOrder from "@/components/app/NewOrder";
import OrderDrawer, { useModal } from "@/components/app/OrderDrawer";
import OrderList from "@/components/app/OrderList";
import Sent from "@/components/app/Sent";
import Overview from "@/components/app/Overview";
import { Settings } from "@/components/app/Settings";
import { Chat, Email, Help, SoftOne } from "@/components/app/Setup";
import { Team } from "@/components/app/Team";
import { Logo, SourceTile, sourceName } from "@/components/app/parts";
import { Menu } from "@/components/app/Picker";

/** How long the pretend send takes, so the "Sending…" state can be seen. */
const SEND_MS = 900;
const isSent = (o: Order) => o.sent;
const isOpen = (o: Order) => !o.sent;

/** Who is signed in for real, with their company and its order address. */
type Me = { email: string; name: string; supplier: string | null; address: string | null; demo?: boolean };

export default function Workspace({
  lang,
  fresh = false,
  me = null,
  first = null,
}: {
  lang: Lang;
  fresh?: boolean;
  /** The company's saved orders, sent with the page so they are on screen without being asked for. */
  first?: KeptOrder[] | null;
  /**
   * Null: accounts are off, and the app is the open sample on the sample's own morning. A company signed in sees
   * its own orders on the real date; a demo company sees the sample's orders as well, moved to today.
   */
  me?: Me | null;
}) {
  // Before anything is worked out, since every screen counts from this clock.
  runOnRealTime(Boolean(me));
  const demo = me?.demo === true;
  /** The sample is on show: without accounts, and for a demo company. */
  const sampled = !me || demo;
  const t = tr(lang, el);
  const search = useSearchParams();
  const asked = search.get("view") ?? "";
  const view: View = (VIEWS as readonly string[]).includes(asked) ? (asked as View) : "overview";

  // A new workspace has nothing in it yet: no customers, no products, no orders.
  const [loaded, setLoaded] = useState(!fresh);
  // How big a supplier the sample describes. A person showing the prototype picks it in "Your settings", and the
  // choice is kept on this device. A link can ask for one too: /app?size=large.
  const [size, setSizeNow] = useState<Size>("medium");
  const sample = sampleFor(size);
  // A real company starts from nothing and is filled from the database; only the sample starts with orders.
  const [orders, setOrders] = useState<Order[]>(fresh || me ? [] : sample.orders);
  // Whether the company's orders have been read yet, so a desk is never shown empty when it is only not read.
  const [ordersState, setOrdersState] = useState<"loading" | "ready" | "failed">(me ? "loading" : "ready");
  const [aliases, setAliases] = useState<Alias[]>([]);
  // What is typed in a list's search box. It is kept in the address (?q=feta) like the other filters, so a
  // refresh or a shared link shows the same list.
  const [query, setQueryNow] = useState(() => search.get("q") ?? "");
  const setQuery = (text: string) => {
    setQueryNow(text);
    const p = new URLSearchParams(window.location.search);
    if (text.trim()) p.set("q", text);
    else p.delete("q");
    const s = p.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}`);
  };
  const askedQuery = search.get("q") ?? "";
  useEffect(() => {
    // Back and forward change the address without anything being typed.
    setQueryNow((had) => (had.trim() === askedQuery.trim() ? had : askedQuery));
  }, [askedQuery]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [lineId, setLineId] = useState<string | null>(null);
  const [customerCode, setCustomerCode] = useState<string | null>(null);
  const [sending, setSending] = useState<string[]>([]);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  // The sample's people when accounts are off; with accounts on, the real team, read from the server.
  const [team, setTeam] = useState<Member[]>(me ? [] : TEAM);
  const [canManage, setCanManage] = useState(false);
  // Whether the real team has been read yet, so the Team screen never shows an empty list as if no one were there.
  const [teamState, setTeamState] = useState<"loading" | "ready" | "failed">(me ? "loading" : "ready");
  const [newOpen, setNewOpen] = useState(false);
  // The bell: which of its two lists is showing, and when this person last looked (desk time, to the minute).
  // Until that is known nothing counts as new. A person who has never looked starts from when the app opened.
  const [seen, setSeen] = useState<string | null>(null);
  // The kinds of notification this person has turned off, in "Your settings". None, until they choose.
  const [bellOff, setBellOffNow] = useState<BellKind[]>([]);
  const setBellOff = (off: BellKind[]) => {
    setBellOffNow(off);
    // What a choice brings back into the list is not news: the list is taken as seen from here.
    known.current = null;
    if (me) void post("/api/bell", "POST", { off: off.join(",") });
    else
      try {
        window.localStorage.setItem("oi-bell-off", off.join(","));
      } catch {
        // Not kept: the choice lasts for this visit.
      }
  };
  const kinds = (list: unknown): BellKind[] =>
    (Array.isArray(list) ? list : String(list ?? "").split(",")).filter((k): k is BellKind =>
      (BELL_KINDS as readonly string[]).includes(k),
    );
  const readIds = useRef(new Set<string>());
  // Drawn again when a notification is opened, so its dot and the bell's number change at once.
  const [, setReadTick] = useState(0);
  const feedNow = useRef<FeedItem[]>([]);
  // Which notifications this person has opened, kept on this device so they stay read after a refresh.
  useEffect(() => {
    try {
      const kept: unknown = JSON.parse(window.localStorage.getItem("oi-bell-read") ?? "[]");
      if (Array.isArray(kept))
        for (const id of kept.slice(-300)) if (typeof id === "string") readIds.current.add(id);
      setReadTick((n) => n + 1);
    } catch {
      // Nothing kept, or storage is closed to the page.
    }
  }, []);
  const keepRead = () => {
    try {
      window.localStorage.setItem("oi-bell-read", JSON.stringify([...readIds.current].slice(-300)));
    } catch {
      // Not kept: it is read for this visit.
    }
  };
  /** Opening a notification marks that one as read: its dot goes, and the bell counts one fewer. */
  const markRead = (id: string) => {
    if (readIds.current.has(id)) return;
    readIds.current.add(id);
    keepRead();
    setReadTick((n) => n + 1);
  };
  // What was in the feed when this person last looked, on this screen. Null until the first look is known.
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    let stopped = false;
    const start = (at: string | null) => !stopped && setSeen(at ? deskTimeOf(at) : deskNow());
    if (!me) {
      let kept: string | null = null;
      try {
        kept = window.localStorage.getItem("oi-bell-seen");
        setBellOffNow(kinds(window.localStorage.getItem("oi-bell-off")));
      } catch {
        // Storage is closed to the page: this visit starts from now.
      }
      start(kept);
      if (!kept)
        try {
          window.localStorage.setItem("oi-bell-seen", new Date().toISOString());
        } catch {
          // Not kept: it starts from now again next visit.
        }
      return;
    }
    fetch("/api/bell", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { seen: null }))
      .then((got: { seen: string | null; off?: unknown }) => {
        if (!stopped) setBellOffNow(kinds(got.off ?? []));
        start(got.seen);
        // A person's first look sets where "new" starts, once, so what arrives after it stays unread until
        // they open it, however often the page is loaded again.
        if (!stopped && !got.seen) void post("/api/bell", "POST", {});
      })
      .catch(() => start(null));
    return () => {
      stopped = true;
    };
  }, [me]);
  // An order opened from anywhere, a list as much as the bell, is one this person has seen.
  useEffect(() => {
    if (!openId) return;
    markRead(`new/${openId}`);
    markRead(`overdue/${openId}`);
    // markRead is the same for the life of the screen in all that matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);
  /** "Mark all as read": everything in the bell is read, here at once and against the person for next time. */
  const markSeen = () => {
    for (const item of feedNow.current) readIds.current.add(item.id);
    keepRead();
    known.current = new Set(feedNow.current.map((item) => item.id));
    setSeen(deskNow());
    if (me) void post("/api/bell", "POST", {});
    else
      try {
        window.localStorage.setItem("oi-bell-seen", new Date().toISOString());
      } catch {
        // Not kept: it starts from now again next visit.
      }
  };
  // The dashboard's top bar is see-through over its painting; once the page has scrolled it turns solid.
  const [scrolled, setScrolled] = useState(false);
  // A demo company's sample, moved to today. Put on screen once the page is up, not before: the server that
  // first draws the page and the browser can be a minute apart, and would draw different times.
  const [moved, setMoved] = useState<Order[]>([]);
  const lay = (next: Size, onScreen: boolean) => {
    const s = sampleAt(sampleFor(next), deskNow());
    setMoved(s.history);
    // The company's own orders stay; only the sample's are changed for the new ones.
    if (onScreen) setOrders((now) => [...s.orders, ...now.filter((o) => kept.current.has(o.id))]);
  };
  useEffect(() => {
    if (!sampled) return;
    let kept: string | null = new URLSearchParams(window.location.search).get("size");
    try {
      kept ??= window.localStorage.getItem("oi-size");
    } catch {
      // Storage is closed to the page: the size stays as it is.
    }
    const asked = kept && (SIZES as string[]).includes(kept) ? (kept as Size) : "medium";
    if (asked !== "medium") setSizeNow(asked);
    if (demo) lay(asked, !fresh);
    else if (asked !== "medium" && !fresh) setOrders(sampleFor(asked).orders);
    // Once, when the app opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 12);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  // The part of the screen that can be seen, for the sheets on a phone: it shrinks while the keyboard is up, and an
  // iPhone can leave it moved after the keyboard goes. Read again a moment after focus changes, because the phone
  // does not always say when it has settled. Left alone while the page is pinched to a zoom.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    const read = () => {
      if (Math.abs(vv.scale - 1) > 0.01) return;
      root.style.setProperty("--vv-height", `${Math.round(vv.height)}px`);
      root.style.setProperty("--vv-top", `${Math.round(vv.offsetTop)}px`);
    };
    const waits: ReturnType<typeof setTimeout>[] = [];
    const soon = () => {
      read();
      waits.push(setTimeout(read, 120), setTimeout(read, 450), setTimeout(read, 900));
    };
    read();
    vv.addEventListener("resize", read);
    vv.addEventListener("scroll", read);
    window.addEventListener("resize", read);
    document.addEventListener("focusin", soon);
    document.addEventListener("focusout", soon);
    return () => {
      waits.forEach(clearTimeout);
      vv.removeEventListener("resize", read);
      vv.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      document.removeEventListener("focusin", soon);
      document.removeEventListener("focusout", soon);
      root.style.removeProperty("--vv-height");
      root.style.removeProperty("--vv-top");
    };
  }, []);
  // The strip behind a phone's clock: the painting's top colour while the dashboard header sits over it. The page's
  // own background follows, for browsers that colour that strip from the page and not from the bar at its top.
  const underSky = view === "overview" && !scrolled;
  useEffect(() => {
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    theme?.setAttribute("content", underSky ? "#2a2622" : "#f5f1ea");
    document.documentElement.classList.toggle("oi-under-sky", underSky);
    return () => document.documentElement.classList.remove("oi-under-sky");
  }, [underSky]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const say = (text: string) => {
    const id = Date.now();
    setToast({ text, id });
    later(() => setToast((now) => (now?.id === id ? null : now)), 3200);
  };
  const soon = () => say(t("This part isn’t built yet"));

  // Real orders: emails forwarded to the supplier's address. The server is asked for them when the app opens,
  // every half minute, and when the window is looked at again; each new one is read into a draft order.
  const customersNow = useRef(sample.customers);
  customersNow.current = sample.customers;
  const sayNow = useRef(say);
  sayNow.current = say;
  const told = useRef(new Set<string>());

  // With accounts on, the company's real orders (read from its emails, or added by hand) are kept in the
  // database, so they are still there, as they were left, after a reload or on a colleague's screen. The
  // sample's orders are not kept. `kept` holds, for each real order, what the database has and its version.
  const keeps = Boolean(me);
  const kept = useRef(new Map<string, { json: string; version: number }>());
  const saving = useRef(new Set<string>());
  const ordersNow = useRef(orders);
  ordersNow.current = orders;
  /**
   * A change to the orders that comes from the database, not from the person here. `ordersNow` is brought up to
   * date at once, not at the next drawing of the screen, so a save that starts in between never mistakes an
   * order just received for one changed here.
   */
  const receive = (change: (now: Order[]) => Order[]) => {
    ordersNow.current = change(ordersNow.current);
    setOrders(change);
  };
  /** Puts orders from the database on the screen, but never over a change made here that is not saved yet. */
  const show = (rows: KeptOrder[]) => {
    const take = rows.filter((row) => {
      const local = ordersNow.current.find((o) => o.id === row.number);
      if (!local) return true;
      const had = kept.current.get(row.number);
      return Boolean(had) && canon(local) === had!.json && row.version > had!.version;
    });
    if (take.length === 0) return;
    for (const row of take) kept.current.set(row.number, { json: canon(row.data), version: row.version });
    receive((now) => {
      const by = new Map(take.map((row) => [row.number, row.data]));
      return [
        ...now.map((o) => by.get(o.id) ?? o),
        ...take.filter((row) => !now.some((o) => o.id === row.number)).map((row) => row.data),
      ];
    });
  };
  const showNow = useRef(show);
  showNow.current = show;
  // The orders that came with the page go on the screen before it is first painted, so a signed-in desk opens
  // with its orders and not with an outline of them. They are put on here and not while the server draws the
  // page: the server and the browser can be a minute apart and would draw different waits.
  const firstNow = useRef(first);
  useLayoutEffect(() => {
    const rows = firstNow.current;
    if (!rows) return;
    showNow.current(rows);
    setOrdersState("ready");
  }, []);
  // Orders come in by email from the team. Emails from anyone else are held for a person to decide on; and
  // each person keeps the list of other addresses they forward from, each confirmed by a link sent to it.
  const [held, setHeld] = useState<HeldEmail[]>([]);
  const [addresses, setAddresses] = useState<{ email: string; confirmed: boolean }[]>([]);
  const heldTold = useRef(new Set<string>());
  const lookNow = useRef<() => void>(() => {});
  const loadAddresses = async () => {
    try {
      const res = await fetch("/api/aliases", { cache: "no-store" });
      if (res.ok) setAddresses((await res.json()).addresses ?? []);
    } catch {
      // The list stays as it was shown.
    }
  };
  const loadTeam = async () => {
    try {
      const res = await fetch("/api/team", { cache: "no-store" });
      if (!res.ok) return setTeamState((now) => (now === "ready" ? now : "failed"));
      const got = await res.json();
      type Person = { id: string; name: string | null; email: string; role: Role; addresses: string[] };
      type Invited = { email: string; role: Role; until: string };
      setCanManage(Boolean(got.canManage));
      setTeam([
        ...((got.members ?? []) as Person[]).map((m) => ({
          id: m.id,
          name: m.name ? { en: m.name, el: m.name } : null,
          email: m.email,
          role: m.role,
          viber: false,
          // A linked WhatsApp phone is kept among a person's addresses, written wa-<number>@…: it is said as
          // "linked", not listed as an email address.
          whatsapp: m.addresses.some((a) => /^wa-\d+@in\.useorderinbox\.com$/.test(a)),
          you: m.id === got.you,
          addresses: m.addresses.filter((a) => !/^wa-\d+@in\.useorderinbox\.com$/.test(a)),
        })),
        ...((got.invites ?? []) as Invited[]).map((i) => ({
          id: `invite:${i.email}`,
          name: null,
          email: i.email,
          role: i.role,
          viber: false,
          whatsapp: false,
          invitedUntil: i.until,
        })),
      ]);
      setTeamState("ready");
    } catch {
      // A list already shown stays as it was; a first read that failed says so.
      setTeamState((now) => (now === "ready" ? now : "failed"));
    }
  };
  const post = async (path: string, method: "POST" | "PATCH" | "DELETE", body: Record<string, string>) => {
    try {
      const res = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return { ok: res.ok, got: await res.json().catch(() => null) };
    } catch {
      return { ok: false, got: null };
    }
  };
  /** Takes the next order number from the database. Null when that failed or this person may not add orders. */
  const claim = async (emailId: string | null): Promise<Claimed | null> => {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailId ? { emailId } : {}),
      });
      return res.ok ? ((await res.json()) as Claimed) : null;
    } catch {
      return null;
    }
  };
  /** Saves every real order that is not as the database has it. A save that fails is tried again later. */
  const flush = async () => {
    let failed = false;
    for (const o of ordersNow.current) {
      const had = kept.current.get(o.id);
      if (!had || saving.current.has(o.id)) continue;
      const json = canon(o);
      if (json === had.json) continue;
      saving.current.add(o.id);
      try {
        const res = await fetch("/api/orders", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ number: o.id, version: had.version, data: o }),
        });
        const got = await res.json().catch(() => null);
        if (res.ok && got?.saved) kept.current.set(o.id, { json, version: got.version });
        else if (res.status === 409 && got?.data) {
          // Someone else saved this order first. Theirs stands; what was changed here is let go.
          kept.current.set(o.id, { json: canon(got.data), version: got.version });
          receive((now) => now.map((x) => (x.id === o.id ? (got.data as Order) : x)));
          // Not said for an order that two screens read from the same email at the same moment.
          if (had.version > 0)
            sayNow.current(t("Someone else changed this order. You now see their version."));
        } else failed = true;
      } catch {
        failed = true;
      } finally {
        saving.current.delete(o.id);
      }
    }
    // Something changed again while a save was on its way: go round once more.
    const behind = ordersNow.current.some((o) => {
      const had = kept.current.get(o.id);
      return had && !saving.current.has(o.id) && canon(o) !== had.json;
    });
    if (behind && !failed) later(() => void flushNow.current(), 400);
  };
  const flushNow = useRef(flush);
  flushNow.current = flush;
  useEffect(() => {
    if (!keeps) return;
    const wait = setTimeout(() => void flushNow.current(), 500);
    return () => clearTimeout(wait);
  }, [orders, keeps]);
  // The person at the desk: whoever is signed in, or the sample's Eleni when accounts are off.
  const user = me
    ? {
        name: { en: me.name, el: me.name },
        initial: { en: me.name.slice(0, 1).toUpperCase(), el: me.name.slice(0, 1).toUpperCase() },
      }
    : USER;
  // Waiting times and "today" move on while the screen is left open.
  const [, tick] = useState(0);
  useEffect(() => {
    if (!me) return;
    const every = setInterval(() => tick((n) => n + 1), 60_000);
    return () => clearInterval(every);
  }, [me]);
  useEffect(() => {
    // The sample shown to a signed-in company has no mail of its own to look for.
    if (!loaded) return;
    let stopped = false;
    let first = true;
    let looking = false;
    // A look asked for while one is running is not dropped: one more is made straight after.
    let again = false;
    const look = async () => {
      if (looking) {
        again = true;
        return;
      }
      looking = true;
      try {
        do {
          again = false;
          await lookOnce();
        } while (again && !stopped);
      } finally {
        looking = false;
      }
    };
    const newOrders = (list: Order[]) =>
      list.length === 1
        ? fill(t("New order by email from {name}"), { name: list[0].customer.name[lang] })
        : fill(t("{n} new orders by email"), { n: list.length });
    const lookOnce = async () => {
      // First what the database has: orders already read and worked on, here or on a colleague's screen.
      const have = new Set<string>();
      if (keeps) {
        try {
          const res = await fetch("/api/orders", { cache: "no-store" });
          if (res.ok && !stopped) {
            const rows = ((await res.json()).orders ?? []) as KeptOrder[];
            setOrdersState("ready");
            rows.forEach((row) => row.data.emailId && have.add(row.data.emailId));
            show(rows);
            // Orders the server made from emails that landed since the last look. Said once, and as one
            // message however many came together; not for the ones already there when the app opened.
            const landed = rows.filter((row) => row.data.emailId && !told.current.has(row.data.emailId));
            landed.forEach((row) => told.current.add(row.data.emailId!));
            if (!first && landed.length > 0) sayNow.current(newOrders(landed.map((row) => row.data)));
          } else if (!stopped) setOrdersState((now) => (now === "ready" ? now : "failed"));
        } catch {
          // Asked again next time. Orders already shown stay as they are.
          if (!stopped) setOrdersState((now) => (now === "ready" ? now : "failed"));
        }
        void flushNow.current();
        // A link may have been clicked in the mail program since the last look.
        if (!first) void loadAddresses();
      }
      let got: InboundAnswer;
      try {
        const res = await fetch("/api/inbound", { cache: "no-store" });
        if (!res.ok) return;
        got = await res.json();
      } catch {
        return;
      }
      if (stopped || !got.on) return;
      if (keeps) {
        // Emails from senders not on the list: shown on the Email page, and said once when they turn up.
        const waiting = got.held ?? [];
        setHeld(waiting);
        const newly = waiting.filter((h) => !heldTold.current.has(h.id));
        newly.forEach((h) => heldTold.current.add(h.id));
        if (newly.length > 0)
          sayNow.current(
            newly.length === 1
              ? t("An email is held: its sender isn’t on your list. See the Email page.")
              : fill(t("{n} emails are held: their senders aren’t on your list. See the Email page."), {
                  n: newly.length,
                }),
          );
      }
      // Oldest first, so the numbers they get follow the order they came in.
      const emails = [...got.emails].sort((a, b) => a.at.localeCompare(b.at));
      // Said once each, and not for the ones already there when the app opened.
      const news = emails.filter((e) => !told.current.has(e.id));
      news.forEach((e) => told.current.add(e.id));
      const customers = customersNow.current;
      // Who brought it in goes on the order, whichever of the screen and the server makes it first.
      const read = (e: (typeof emails)[number], id: string): Order => ({
        ...orderFromEmail(e, customers, PRODUCTS, keeps ? deskTimeOf(e.at) : NOW, id),
        ...(e.by ? { by: e.by } : {}),
      });
      if (!first && news.length > 0) sayNow.current(newOrders(news.map((e) => read(e, "ORD-0"))));
      first = false;
      if (!keeps) {
        setOrders((now) => {
          const fresh = emails.filter((e) => !now.some((o) => o.emailId === e.id));
          if (fresh.length === 0) return now;
          let n = 5000 + now.filter((o) => o.emailId).length;
          return [...now, ...fresh.map((e) => read(e, `ORD-${++n}`))];
        });
        return;
      }
      // Each email not yet an order takes a number from the database and is read into one. If a colleague's
      // screen got there first, their order is shown instead.
      const made: Order[] = [];
      for (const e of emails) {
        if (have.has(e.id) || ordersNow.current.some((o) => o.emailId === e.id)) continue;
        const claimed = await claim(e.id);
        if (stopped) return;
        if (claimed?.data) show([{ ...claimed, data: claimed.data }]);
        else if (claimed) {
          kept.current.set(claimed.number, { json: "", version: claimed.version });
          made.push(read(e, claimed.number));
        }
        // No number (no connection, or this person can only look): the order is shown, but not kept.
        else
          made.push(
            read(e, `ORD-${9000 + made.length + 1 + ordersNow.current.filter((o) => o.emailId).length}`),
          );
      }
      if (made.length > 0)
        receive((now) => [
          ...now,
          ...made.filter((m) => !now.some((o) => o.id === m.id || o.emailId === m.emailId)),
        ]);
    };
    look();
    lookNow.current = () => void look();
    if (keeps) {
      void loadAddresses();
      void loadTeam();
    }
    // The database says so the moment an order is added or changed, by the server or by a colleague, and the
    // screen looks straight away. Changes that come together are taken in one look. The timer below stays, for
    // when that line is down.
    const db = keeps ? createSupabaseBrowser() : null;
    let soon: ReturnType<typeof setTimeout> | undefined;
    const live = db
      ?.channel("orders-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (change) => {
        // This screen's own save coming back: nothing new to look for.
        const row = change.new as { number?: string; version?: number } | null;
        const had = row?.number ? kept.current.get(row.number) : undefined;
        if (had && typeof row?.version === "number" && had.version >= row.version) return;
        clearTimeout(soon);
        soon = setTimeout(() => void look(), 500);
      })
      .subscribe();
    // Every eight seconds while the screen is being looked at; a screen in the background waits until it is
    // looked at again, and then looks at once.
    const every = setInterval(() => document.visibilityState === "visible" && void look(), 8_000);
    const back = () => document.visibilityState === "visible" && look();
    document.addEventListener("visibilitychange", back);
    return () => {
      stopped = true;
      clearTimeout(soon);
      if (db && live) void db.removeChannel(live);
      lookNow.current = () => {};
      clearInterval(every);
      document.removeEventListener("visibilitychange", back);
    };
    // Asked again when the sample changes size: today's orders start again then, and so do these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, size, lang]);

  // What the screens list and count: every order but the discarded ones. `orders` itself keeps them all, so a
  // discarded order is still saved, and the email it came from is not read into a new order.
  // A real order from an earlier day stays on the desk until it is sent; once sent, it is history the next day.
  const standing = orders.filter((o) => !o.discarded);
  const isPast = (o: Order) => keeps && o.sent && dayOf(o) < todayIs();
  const live = standing.filter((o) => !isPast(o));
  const discarded = orders.filter((o) => o.discarded);
  const count = {
    all: live.length,
    review: live.filter(needsYou).length,
    ready: live.filter((o) => statusOf(o) === "ready").length,
    sent: live.filter(isSent).length,
  };
  const history = !loaded ? [] : keeps ? [...standing.filter(isPast), ...moved] : sample.history;
  const sentSoFar = useRef(0);
  const open = [...orders, ...history].find((o) => o.id === openId) ?? null;
  const line = open?.lines.find((l) => l.id === lineId) ?? null;

  /** A screen's address: the view, and whether this is still a new workspace. */
  const address = (base: string, v: View, isNew: boolean, params: Record<string, string> = {}) => {
    const p = new URLSearchParams();
    if (v !== "overview") p.set("view", v);
    for (const [k, value] of Object.entries(params)) p.set(k, value);
    if (isNew) p.set("new", "1");
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };
  const home = lang === "el" ? "/el/app" : "/app";
  const href = (v: View, params?: Record<string, string>) => address(home, v, !loaded, params);
  const go = (v: View, params?: Record<string, string>) => {
    window.history.pushState(null, "", href(v, params));
    setQueryNow("");
    setMoreOpen(false);
    window.scrollTo({ top: 0 });
  };

  /** Sends orders to the ERP as drafts. Here it only waits a moment and marks them sent. */
  function send(ids: string[], done: string) {
    if (!ids.length) return;
    setSending((now) => [...now, ...ids]);
    later(() => {
      // The ERP answers with its own number for each draft. Here the numbers are made up, in order.
      const numbers = new Map(ids.map((id) => [id, erpNumber(NEXT_ERP_NO + sentSoFar.current++)]));
      setOrders((now) =>
        now.map((o) =>
          ids.includes(o.id)
            ? { ...o, sent: true, sentAt: deskNow(), approvedBy: user.name, erpNo: numbers.get(o.id) }
            : o,
        ),
      );
      setSending((now) => now.filter((id) => !ids.includes(id)));
      setOpenId((now) => (now && ids.includes(now) ? null : now));
      say(done);
    }, SEND_MS);
  }
  const sendAllReady = () => {
    const ids = live.filter((o) => statusOf(o) === "ready" && !sending.includes(o.id)).map((o) => o.id);
    send(
      ids,
      ids.length === 1
        ? t("Order sent to SoftOne")
        : fill(t("{n} orders sent to SoftOne"), { n: ids.length }),
    );
  };
  /** A person has settled a line: it now points at the product, quantity and unit they chose. */
  function settle(order: Order, settled: Line, c: Choice) {
    setOrders((now) =>
      now.map((o) =>
        o.id !== order.id
          ? o
          : {
              ...o,
              edited: true,
              lines: o.lines.map((l): Line =>
                l.id === settled.id
                  ? // What the customer's unit was no longer matters: a person has said how many of what.
                    {
                      ...l,
                      productId: c.productId,
                      qty: c.qty,
                      unit: c.unit,
                      state: "sure",
                      unitSaid: undefined,
                    }
                  : l,
              ),
            },
      ),
    );
    // "Remember" keeps the customer's words against the product: for everyone, or for this customer only.
    const words = settled.asked || wordsOnly(settled.said[lang]);
    if (words && (c.forCustomer || c.forEveryone)) {
      const customer = c.forEveryone ? null : order.customer;
      setAliases((now) => [
        ...now.filter((a) => !(a.words === words && a.customer?.code === customer?.code)),
        { words, productId: c.productId, customer },
      ]);
    }
    setLineId(null);
  }
  /** Changes the supplier the sample describes. Today's orders start again from that sample. */
  const setSize = (next: Size) => {
    setSizeNow(next);
    setOpenId(null);
    setLineId(null);
    setCustomerCode(null);
    if (demo) lay(next, loaded);
    else if (loaded) setOrders(sampleFor(next).orders);
    try {
      window.localStorage.setItem("oi-size", next);
    } catch {
      // Private browsing: the choice lasts until the page is closed.
    }
  };
  const loadSample = () => {
    setLoaded(true);
    if (demo) lay(size, true);
    else if (!me) setOrders(sample.orders);
    window.history.replaceState(null, "", address(home, view, false));
  };

  const tabs: View[] = ["overview", "queue", "sent", "customers"];
  // These screens are made of orders: until the company's own have been read, they say so instead of showing none.
  const onOrders = loaded && tabs.includes(view);

  const app: App = {
    lang,
    t,
    view,
    orders: live,
    discarded,
    loaded,
    customers: loaded ? sample.customers : [],
    sample,
    setSize,
    sampled,
    bellOff,
    setBellOff,
    ordersState: onOrders ? ordersState : "ready",
    readOrders: () => lookNow.current(),
    // The sample's own last week is set against its morning, wherever in the day that morning now ends.
    lastWeek: sampled ? sample.lastWeekByNow : lastWeekByNow([...live, ...history]),
    user,
    company: me?.supplier ?? COMPANY,
    intake: me?.address ?? INTAKE_EMAIL,
    real: keeps,
    held,
    addresses,
    linkAddress: async (email) => {
      if (!keeps) {
        // The open sample has no accounts: the address is shown waiting, and nothing is emailed.
        if (!EMAIL.test(email)) return "bad";
        setAddresses((now) => [...now.filter((a) => a.email !== email), { email, confirmed: false }]);
        return "sample";
      }
      const { got } = await post("/api/aliases", "POST", { email, lang });
      await loadAddresses();
      return typeof got?.result === "string" ? got.result : "fail";
    },
    unlinkAddress: async (email) => {
      if (!keeps) {
        setAddresses((now) => now.filter((a) => a.email !== email));
        return true;
      }
      const { ok } = await post("/api/aliases", "DELETE", { email });
      await loadAddresses();
      // Emails from that address are held from now on.
      lookNow.current();
      return ok;
    },
    setAside: async (emailId) => {
      const { ok } = await post("/api/held", "POST", { id: emailId });
      if (ok) setHeld((now) => now.filter((h) => h.id !== emailId));
      return ok;
    },
    teamDo: keeps
      ? {
          canManage,
          state: teamState,
          reload: () => {
            setTeamState((now) => (now === "ready" ? now : "loading"));
            void loadTeam();
          },
          invite: async (email, role) => {
            const { got } = await post("/api/team", "POST", { email, role, lang });
            await loadTeam();
            return typeof got?.result === "string" ? got.result : "fail";
          },
          setRole: async (m, role) => {
            const { ok } = await post("/api/team", "PATCH", { member: m.id, role });
            await loadTeam();
            return ok;
          },
          remove: async (m) => {
            const { ok } = await post(
              "/api/team",
              "DELETE",
              m.invitedUntil ? { invite: m.email } : { member: m.id },
            );
            await loadTeam();
            // Their emails are held from now on.
            lookNow.current();
            return ok;
          },
        }
      : null,
    login: me?.email ?? TEAM[0].email,
    langHref: (l) => `${l === "el" ? "/el/app" : "/app"}${address("", view, !loaded)}`,
    home,
    history,
    aliases,
    count,
    sending,
    query,
    setQuery,
    open: setOpenId,
    openCustomer: setCustomerCode,
    dayText: (iso: string) => {
      const w = when(iso, lang);
      return iso.slice(0, 10) === todayIs()
        ? `${t("Today")} · ${w.time}`
        : `${w.weekday} ${w.day} ${w.month}`;
    },
    sendAllReady,
    sendOne: (id) => send([id], t("Order sent to SoftOne")),
    loadSample,
    say,
    soon,
    href,
    go,
    team,
    setTeam,
    newOrder: () => setNewOpen(true),
    param: (name) => search.get(name),
    setParam: (name, value) => {
      // Read from the address itself, not the last render, so two changes in a row both stick.
      const p = new URLSearchParams(window.location.search);
      if (value === null) p.delete(name);
      else p.set(name, value);
      const text = p.toString();
      window.history.replaceState(null, "", text ? `${home}?${text}` : home);
    },
  };

  const title: Record<View, string> = {
    overview: t("Overview"),
    queue: t("Order queue"),
    sent: t("Sent"),
    customers: t("Customers"),
    products: t("Products"),
    chat: "Viber · WhatsApp",
    email: "Email",
    softone: "SoftOne",
    team: t("Team"),
    settings: t("Your settings"),
    help: t("Help"),
  };
  const icon: Record<View, IconName> = {
    overview: "grid",
    queue: "inbox",
    sent: "up",
    customers: "people",
    products: "box",
    chat: "chat",
    email: "mail",
    softone: "sync",
    team: "user",
    settings: "sliders",
    help: "help",
  };
  // A plain function, not a component: the menu is redrawn with the screen and keeps no state of its own.
  const navItem = (v: View) => (
    <ViewLink key={v} to={v} className="oi-nav" title={title[v]}>
      <Icon name={icon[v]} />
      <span className="oi-navtext">{title[v]}</span>
      {v === "queue" && count.review > 0 && <span className="oi-count oi-num">{count.review}</span>}
      {/* Emails held from senders who are not on the team wait on the Email page. */}
      {v === "email" && held.length > 0 && <span className="oi-count oi-num">{held.length}</span>}
    </ViewLink>
  );
  // The trail: workspace, then the part of the menu the screen sits under, the screen, and a filter if one is on.
  const section: Partial<Record<View, string>> = {
    chat: t("Channels"),
    email: t("Channels"),
    softone: t("Settings"),
    team: t("Settings"),
    settings: t("Settings"),
    help: t("Settings"),
  };
  const narrowed =
    view === "queue"
      ? { review: t("Review"), ready: t("Ready", "filter") }[search.get("filter") ?? ""]
      : view === "sent"
        ? {
            today: t("Today"),
            yesterday: t("Yesterday"),
            week: t("Last 7 days"),
            month: t("Last 30 days"),
            earlier: t("Earlier"),
          }[search.get("span") ?? ""]
        : undefined;
  const chevron = <Icon name="right" size={12} stroke={2.4} />;
  // The bell has two lists. "New" is what happened, newest first: orders arriving, emails held, orders gone
  // overdue, what colleagues sent or discarded. "Waiting on you" is the orders that need a person. Both are
  // taken from the orders themselves, so neither is ever out of date. What is new to this person is kept
  // against them, not the device.
  const waiting = live.filter(needsYou);
  const feed = feedOf(orders, held, deskNow(), me ? [me.name] : [USER.name.en, USER.name.el])
    .filter((item) => wanted(item, bellOff, needsYou))
    .slice(0, 40);
  feedNow.current = feed;
  // New to this person: later than their last look, or first seen on this screen since then. The second half
  // matters because an order is timed by when its email came, which can be a minute before it lands here.
  if (known.current === null && seen !== null && ordersState === "ready")
    known.current = new Set(feed.map((item) => item.id));
  // The number stays one a person can act on, and works the same for every company, the demo one included. An
  // item counts as unopened only if it needs someone (an order to review or with nothing found, one gone
  // overdue, an email held) and is less than a day old. Orders read cleanly and what colleagues did are listed,
  // but ask nothing of anyone, so they carry no dot and add nothing to the number.
  const dayAgo = new Date(Date.parse(`${deskNow()}:00Z`) - 86_400_000).toISOString().slice(0, 16);
  const counts = (item: FeedItem) =>
    item.at >= dayAgo &&
    (item.kind === "held" ||
      item.kind === "overdue" ||
      (item.kind === "new" && needsYou(item.order)) ||
      (item.kind === "many" && item.orders.some(needsYou)));
  const unread = feed.filter(
    (item) =>
      counts(item) &&
      (isUnread(item, seen, readIds.current) ||
        (known.current !== null && !known.current.has(item.id) && !readIds.current.has(item.id))),
  );
  // What needs a person now: an order not sent whose delivery has passed, or one to review. Overdue first, then
  // soonest delivery. These head the bell whether or not they are new, so nothing urgent sits behind a tab.
  const isLate = (o: Order) => !o.sent && !o.discarded && o.delivery < deskNow();
  const needsNow = live
    .filter((o) => (isLate(o) && !bellOff.includes("overdue")) || needsYou(o))
    .sort((a, b) => Number(isLate(b)) - Number(isLate(a)) || a.delivery.localeCompare(b.delivery));
  const overdueNow = needsNow.filter(isLate);
  const reviewNow = needsNow.filter((o) => !isLate(o));
  const feedRow = (item: FeedItem) => {
    const base = { id: item.id, unread: unread.includes(item), meta: sinceText(item.at, deskNow(), lang, t) };
    const due = (o: Order) => {
      const w = when(o.delivery, lang);
      return `${w.day} ${w.month} · ${w.time}`;
    };
    if (item.kind === "new") {
      const s = statusOf(item.order);
      return {
        ...base,
        name: item.order.customer.name[lang],
        note: `${fill(t(item.order.lines.length === 1 ? "{n} line" : "{n} lines"), { n: item.order.lines.length })} · ${
          item.order.discarded
            ? t("Discarded", "status")
            : s === "missing"
              ? t("Not found")
              : s === "review"
                ? t("Needs review")
                : s === "sent"
                  ? t("Sent", "status")
                  : t("Ready")
        }`,
        tone:
          s === "missing"
            ? "is-missing"
            : s === "review"
              ? "is-review"
              : s === "sent"
                ? "is-sent"
                : "is-ready",
        lead: <SourceTile source={item.order.source} large />,
        run: () => setOpenId(item.order.id),
      };
    }
    if (item.kind === "many")
      return {
        ...base,
        name: fill(t("{n} new orders"), { n: item.orders.length }),
        note: fill(t("By {channel}, together"), { channel: sourceName(item.orders[0].source, t) }),
        lead: <SourceTile source={item.orders[0].source} large />,
        run: () => go("queue", { channel: item.orders[0].source }),
      };
    if (item.kind === "overdue")
      return {
        ...base,
        name: item.order.customer.name[lang],
        note: `${t("Overdue")} · ${due(item.order)}`,
        tone: "is-missing",
        lead: <SourceTile source={item.order.source} large />,
        run: () => setOpenId(item.order.id),
      };
    if (item.kind === "sent")
      return {
        ...base,
        name: fill(t(item.orders.length === 1 ? "{who} sent {n} order" : "{who} sent {n} orders"), {
          who: item.orders[0].approvedBy?.[lang] ?? item.by,
          n: item.orders.length,
        }),
        note: t("To SoftOne"),
        tone: "is-sent",
        lead: (
          <i className="oi-feed-ic" aria-hidden="true">
            <Icon name="up" size={16} />
          </i>
        ),
        run: () => (item.orders.length === 1 ? setOpenId(item.orders[0].id) : go("sent")),
      };
    if (item.kind === "discarded")
      return {
        ...base,
        name: fill(t("{who} discarded an order"), { who: item.by }),
        note: `${item.order.customer.name[lang]} · ${item.order.id}`,
        lead: (
          <i className="oi-feed-ic" aria-hidden="true">
            <Icon name="close" size={16} />
          </i>
        ),
        run: () => setOpenId(item.order.id),
      };
    return {
      ...base,
      name: t("Email held"),
      note: fill(t("From {from}, not on your team"), { from: item.email.from }),
      tone: "is-review",
      lead: <SourceTile source="email" large />,
      run: () => go("email"),
    };
  };
  const bell = (
    <Menu
      label={t("Notifications")}
      className="oi-iconbtn oi-bell"
      panel
      heading={t("Notifications")}
      empty={t("Nothing needs you, and nothing new in the last 30 days.")}
      actions={[
        // One list, newest first: what came in, what was sent or discarded, what went overdue. Each row says
        // where it stands. What is still waiting on someone is counted on the bell and reached from the foot.
        ...feed.map((item) => {
          const row = feedRow(item);
          return {
            ...row,
            run: () => {
              markRead(item.id);
              row.run();
            },
          };
        }),
        ...(unread.length > 0
          ? [{ id: "bell/read-all", name: t("Mark all as read"), foot: true, run: markSeen }]
          : []),
        ...(overdueNow.length > 0
          ? [
              {
                id: "needs/overdue",
                name: fill(t("See all {n} overdue"), { n: overdueNow.length }),
                foot: true,
                run: () => go("queue", { day: "overdue" }),
              },
            ]
          : []),
        ...(reviewNow.length > 0
          ? [
              {
                id: "needs/review",
                name: fill(t("See all {n} to review"), { n: reviewNow.length }),
                foot: true,
                run: () => go("queue", { filter: "review" }),
              },
            ]
          : []),
      ]}
    >
      <Icon name="bell" />
      {/* The number is how many notifications this person has not opened yet. It falls as each is opened. */}
      {unread.length > 0 && (
        <b className="oi-bell-n oi-num" aria-hidden="true">
          {unread.length > 99 ? "99+" : unread.length}
        </b>
      )}
    </Menu>
  );
  // The person's own settings, language among them, open from their initial.
  const you = (
    <ViewLink to="settings" className="oi-avatar" aria-label={t("Your settings")} title={t("Your settings")}>
      {user.initial[lang]}
    </ViewLink>
  );
  const hold = onOrders && ordersState !== "ready";

  return (
    <AppContext.Provider value={app}>
      <div className="oi">
        <aside className="oi-side">
          <nav aria-label={t("Main")}>
            {/* The logo and name are the way back to the dashboard from anywhere. */}
            <ViewLink to="overview" current={false} className="oi-brand">
              <Logo />
              <span>Order Inbox</span>
            </ViewLink>
            <span className="oi-navlabel">{t("Main menu")}</span>
            {(["overview", "queue", "sent", "customers", "products"] as View[]).map(navItem)}
            <span className="oi-navlabel">{t("Channels")}</span>
            {navItem("chat")}
            {navItem("email")}
            <span className="oi-navlabel is-last">{t("Settings")}</span>
            {navItem("softone")}
            {navItem("team")}
            {navItem("settings")}
            {navItem("help")}
            <span className="oi-grow" />
            {/* Says what is true today. When the ERP is connected this card reports the last sync. */}
            <div className="oi-card oi-conn">
              <span className="oi-dot is-8" style={{ ["--c" as string]: "#a1a1aa" }} aria-hidden="true" />
              <span>
                <b>{sampled ? t("Sample data") : "SoftOne"}</b>
                <span className="oi-sub">{t("Not connected to SoftOne yet")}</span>
              </span>
            </div>
          </nav>
        </aside>

        <div
          className={view === "overview" ? "oi-main is-hero" : "oi-main"}
          data-scrolled={scrolled ? "" : undefined}
        >
          <header className="oi-mobhead">
            <ViewLink to="overview" current={false} className="oi-mobbrand">
              <Logo mark={16} />
              <b>Order Inbox</b>
            </ViewLink>
            {bell}
            {you}
          </header>
          <div className="oi-top">
            <nav className="oi-crumbs" aria-label={t("Breadcrumb")}>
              <ol>
                <li>
                  {/* The workspace is the way home, except on the overview, which is home. */}
                  {view === "overview" ? (
                    <span className="oi-crumb">
                      <Icon name="grid" size={14} />
                      {t("Dashboard")}
                    </span>
                  ) : (
                    <ViewLink to="overview" className="oi-crumb">
                      <Icon name="grid" size={14} />
                      {t("Dashboard")}
                    </ViewLink>
                  )}
                </li>
                {section[view] && (
                  <li>
                    {chevron}
                    <span className="oi-crumb">{section[view]}</span>
                  </li>
                )}
                <li>
                  {chevron}
                  {/* With a filter on, the screen's name takes the filter off again. */}
                  {narrowed ? (
                    <ViewLink to={view} current={false} className="oi-crumb">
                      {title[view]}
                    </ViewLink>
                  ) : (
                    <b className="oi-crumb" aria-current="page">
                      {title[view]}
                    </b>
                  )}
                </li>
                {narrowed && (
                  <li>
                    {chevron}
                    <b className="oi-crumb" aria-current="page">
                      {narrowed}
                    </b>
                  </li>
                )}
              </ol>
            </nav>
            <span className="oi-topright">
              {bell}
              {you}
            </span>
          </div>

          {/* The key gives each screen a fresh start: its own filter and its first page. */}
          <main className="oi-page" key={view}>
            {/* The dashboard has a painted header at its top, so it places these two itself. */}
            {hold && view !== "overview" && (
              <>
                <PageHead
                  title={title[view]}
                  note={
                    {
                      queue: t("Orders that still need someone, soonest delivery first."),
                      sent: t(
                        "Every order sent to SoftOne, newest first. From here on, changes are made in SoftOne.",
                      ),
                      customers: t(
                        "The customers Order Inbox can recognise, with every order each has placed.",
                      ),
                    }[view as "queue" | "sent" | "customers"]
                  }
                />
                <OrdersNotRead />
              </>
            )}
            {view === "overview" && <Overview />}
            {view === "queue" && !hold && (
              <>
                <PageHead
                  title={t("Order queue")}
                  note={t("Orders that still need someone, soonest delivery first.")}
                >
                  <SendReady />
                </PageHead>
                <OrderList
                  title={t("Order queue")}
                  perPage={10}
                  tabs={["all", "review", "ready"]}
                  only={isOpen}
                  caughtUp
                  inAddress
                  more
                />
                {discarded.length > 0 && <OrderList title={t("Discarded")} perPage={5} from={discarded} />}
              </>
            )}
            {view === "sent" && !hold && <Sent />}
            {view === "customers" && !hold && <Customers />}
            {view === "products" && <Products />}
            {view === "chat" && <Chat />}
            {view === "email" && <Email />}
            {view === "softone" && <SoftOne />}
            {view === "team" && <Team />}
            {view === "settings" && <Settings />}
            {view === "help" && <Help />}
          </main>
        </div>

        {/* Safari on an iPhone colours the strip behind the clock from a fixed bar at the top edge of the page, and
            keeps the last colour it saw if that bar turns see-through. This strip is that bar: the painting's top
            colour while the dashboard header sits over it, the page's colour everywhere else. */}
        <div className={underSky ? "oi-tint is-sky" : "oi-tint"} aria-hidden="true" />
        <nav className="oi-tabbar" aria-label={t("Main")}>
          {tabs.map((v) => (
            <ViewLink key={v} to={v} className="oi-tab">
              {/* The pill behind the icon marks the screen you are on, and it darkens under a press. */}
              <span className="oi-tabicon">
                <Icon name={icon[v]} size={18} stroke={view === v ? 2.2 : 2} />
                {v === "queue" && count.review > 0 && <i aria-hidden="true" />}
              </span>
              {v === "queue" ? t("Queue") : title[v]}
            </ViewLink>
          ))}
          {/* Screens that have no tab of their own are under More, so More is the one marked for them. */}
          <button
            type="button"
            className="oi-tab"
            aria-current={tabs.includes(view) ? undefined : "true"}
            onClick={() => setMoreOpen(true)}
          >
            <span className="oi-tabicon">
              <Icon name="dots" size={18} stroke={tabs.includes(view) ? 2 : 2.2} />
            </span>
            {t("More")}
          </button>
        </nav>

        <MoreSheet
          open={moreOpen}
          app={app}
          links={(["products", "chat", "email", "softone", "team", "help"] as View[]).map((v) => ({
            view: v,
            icon: icon[v],
            name: title[v],
          }))}
          onClose={() => setMoreOpen(false)}
        />
        {/* Before the order drawer, so an order opened from a customer's history sits on top of it. */}
        <CustomerDrawer
          customer={sample.customers.find((c) => c.code === customerCode) ?? null}
          onClose={() => setCustomerCode(null)}
        />
        <OrderDrawer
          order={open}
          lang={lang}
          t={t}
          customers={sample.customers}
          sending={open !== null && sending.includes(open.id)}
          onClose={() => setOpenId(null)}
          onLine={(l) => setLineId(l.id)}
          onPick={(l, productId) => {
            if (!open) return;
            // The product is settled; where the customer counted in another unit than it is sold in, the line
            // stays with the person for one more answer: how many.
            if (needsAmount({ ...l, productId }))
              setOrders((now) =>
                now.map((o) =>
                  o.id !== open.id
                    ? o
                    : {
                        ...o,
                        edited: true,
                        lines: o.lines.map((x): Line =>
                          x.id === l.id ? { ...x, productId, options: [] } : x,
                        ),
                      },
                ),
              );
            else
              settle(open, l, {
                productId,
                qty: l.qty,
                unit: l.unit,
                forCustomer: false,
                forEveryone: false,
              });
          }}
          onAmount={(l, unit) =>
            open &&
            l.productId &&
            settle(open, l, {
              productId: l.productId,
              qty: l.qty,
              unit,
              forCustomer: false,
              forEveryone: false,
            })
          }
          onDrop={(l) =>
            open &&
            setOrders((now) =>
              now.map((o) =>
                o.id === open.id ? { ...o, edited: true, lines: o.lines.filter((x) => x.id !== l.id) } : o,
              ),
            )
          }
          onSend={() => open && send([open.id], t("Order sent to SoftOne"))}
          onDiscard={(why) => {
            if (!open || open.sent) return;
            const at = new Date().toISOString();
            setOrders((now) =>
              now.map((o) => (o.id === open.id ? { ...o, discarded: { why, by: user.name.en, at } } : o)),
            );
            setOpenId(null);
            say(fill(t("{id} discarded. It’s kept under Discarded in the queue."), { id: open.id }));
          }}
          onRestore={() => {
            if (!open) return;
            setOrders((now) =>
              now.map((o) => {
                if (o.id !== open.id) return o;
                const { discarded: _gone, ...rest } = o;
                return rest;
              }),
            );
            say(fill(t("{id} is back in the queue"), { id: open.id }));
          }}
          onCustomer={(code) => {
            // The order was matched to the wrong customer: a person names the right one.
            const to = sample.customers.find((c) => c.code === code);
            if (!open || !to) return;
            setOrders((now) => now.map((o) => (o.id === open.id ? { ...o, customer: to, edited: true } : o)));
            say(fill(t("Customer changed to {name}"), { name: to.name[lang] }));
          }}
        />
        {/* On the dashboard and the queue, "Add order" floats in the corner, in reach of a thumb however far the
            page has scrolled: a customer on the phone will not wait for a change of screen. It says what it is
            while the page is at the top, and draws in to its plus once the page has moved. */}
        {(view === "overview" || view === "queue") && loaded && (
          <button
            type="button"
            className={scrolled ? "oi-fab is-small" : "oi-fab"}
            aria-label={t("Add order")}
            onClick={() => setNewOpen(true)}
          >
            <Icon name="plus" size={20} stroke={2.2} />
            <span>{t("Add order")}</span>
          </button>
        )}
        <NewOrder
          open={newOpen}
          lang={lang}
          t={t}
          customers={sample.customers}
          // Orders read from real emails are numbered apart, so they never take the next number here.
          nextId={`ORD-${Math.max(...[...sample.orders, ...orders].filter((o) => !o.emailId && !kept.current.has(o.id)).map((o) => Number(o.id.slice(4)))) + 1}`}
          onClose={() => setNewOpen(false)}
          onAdd={async (typed) => {
            // Who typed it in is kept on the order, so a team can see who brought each one in.
            const written: Order = { ...typed, by: user.name.en };
            let order = written;
            if (keeps) {
              // A real order takes its number from the database, so it is kept from the start.
              const claimed = await claim(null);
              if (!claimed || claimed.data) {
                say(t("The order couldn’t be saved. Try again."));
                return;
              }
              order = renumber(written, claimed.number);
              kept.current.set(claimed.number, { json: "", version: claimed.version });
            }
            setOrders((now) => [...now, order]);
            setNewOpen(false);
            say(fill(t("Order added for {name}"), { name: order.customer.name[lang] }));
            setOpenId(order.id);
          }}
        />
        <MatchDialog
          target={open && line ? { order: open, line } : null}
          lang={lang}
          t={t}
          onUse={(c) => open && line && settle(open, line, c)}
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
    </AppContext.Provider>
  );
}

/** The phone's "More": the screens that have no tab of their own, and the person's settings. */
function MoreSheet({
  open,
  app,
  links,
  onClose,
}: {
  open: boolean;
  app: App;
  links: { view: View; icon: IconName; name: string }[];
  onClose: () => void;
}) {
  const modal = useModal(open, onClose);
  return (
    <dialog className="oi-dialog is-narrow" aria-labelledby="oi-more-title" {...modal}>
      <header className="oi-sheet-head">
        <div>
          <h2 id="oi-more-title">{app.t("More")}</h2>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={app.t("Close")} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      <div className="oi-sheet-body oi-menu">
        {links.map((l) => (
          <ViewLink key={l.view} to={l.view} className="oi-nav">
            <Icon name={l.icon} />
            <span className="oi-navtext">{l.name}</span>
            <Icon name="right" size={13} />
          </ViewLink>
        ))}
        <ViewLink to="settings" className="oi-nav">
          <span className="oi-avatar is-small" aria-hidden="true">
            {app.user.initial[app.lang]}
          </span>
          <span className="oi-navtext">{app.t("Your settings")}</span>
          <Icon name="right" size={13} />
        </ViewLink>
      </div>
    </dialog>
  );
}
