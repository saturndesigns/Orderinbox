"use client";

// A dropdown from the design system: a field-shaped button that opens the system's menu of choices.
// The menu is a popover, so it sits above cards and dialogs and nothing can cut it off; the browser
// closes it on Escape or a click elsewhere and hands focus back to the button.
import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/app/Icon";

/** The parts every menu shares: a button, a popover placed under it, and closing when the page moves. */
export function usePop() {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // A touch on the button while the menu is open closes the menu before the button hears the tap; without this
  // the same tap would open it again, and the menu could not be closed from its button.
  const pressedOpen = useRef(false);
  const justShut = () => {
    const was = pressedOpen.current;
    pressedOpen.current = false;
    return was;
  };
  const hide = () => {
    if (menu.current?.matches(":popover-open")) menu.current.hidePopover();
  };
  const show = () => {
    const m = menu.current;
    const b = button.current;
    if (!m || !b) return;
    m.showPopover();
    // Under the button and at least as wide; above it when there is no room below; never off the screen.
    const at = b.getBoundingClientRect();
    m.style.minWidth = `${at.width}px`;
    const below = at.bottom + 6;
    const above = at.top - 6 - m.offsetHeight;
    m.style.top = `${below + m.offsetHeight > window.innerHeight - 12 && above > 12 ? above : below}px`;
    m.style.left = `${Math.max(12, Math.min(at.left, window.innerWidth - m.offsetWidth - 12))}px`;
    m.focus();
  };
  // The menu is placed once, when it opens. If the page moves under it, it closes instead of drifting.
  useEffect(() => {
    if (!open) return;
    const moved = (e: Event) => {
      if (e.target instanceof Node && menu.current?.contains(e.target)) return;
      // Typing in the menu's search box brings up a phone's keyboard, which resizes and shifts the page.
      const at = document.activeElement;
      if (at instanceof HTMLInputElement && menu.current?.contains(at)) return;
      hide();
    };
    // A touch anywhere else closes it. Phones do not always do this themselves for a touch on plain page.
    const away = (e: Event) => {
      if (!(e.target instanceof Node)) return;
      if (menu.current?.contains(e.target)) return;
      if (button.current?.contains(e.target)) {
        pressedOpen.current = true;
        setTimeout(() => (pressedOpen.current = false), 600);
        return;
      }
      hide();
    };
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("touchstart", away, { capture: true, passive: true });
    window.addEventListener("resize", moved);
    window.addEventListener("scroll", moved, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("touchstart", away, true);
      window.removeEventListener("resize", moved);
      window.removeEventListener("scroll", moved, true);
    };
  }, [open]);
  return { button, menu, open, setOpen, show, hide, justShut };
}

export type Action = {
  name: string;
  /** A second line under the name. */
  note?: string;
  lead?: React.ReactNode;
  /** A status to mark with its dot before the second line: "is-review", "is-missing". */
  tone?: string;
  /** A short figure at the end of the row, such as when the order came in. */
  meta?: string;
  /** The closing row of a panel: where to see the rest. */
  foot?: boolean;
  /** Not seen yet by this person: marked with a dot. */
  unread?: boolean;
  /** Tells rows apart where two could share a name and note. */
  id?: string;
  /** Not a thing to do: a small heading over the rows that follow, with how many there are. */
  label?: boolean;
  count?: number;
  run: () => void;
};

/** A menu of things to do, opened from a button of its own: a row's actions, or what needs a look. */
export function Menu({
  label,
  className,
  children,
  heading,
  actions,
  empty,
  onClick,
  panel = false,
  count,
  tabs,
  tab,
  onTab,
  onShut,
}: {
  /** The button's name, read out; its `children` are what it shows. */
  label: string;
  className: string;
  children: React.ReactNode;
  heading?: string;
  actions: Action[];
  /** What to say when there is nothing to do. */
  empty?: string;
  onClick?: (e: React.MouseEvent) => void;
  /** A roomier list with a title bar, for things that need a look (the bell). */
  panel?: boolean;
  /** How many there are, shown beside the panel's title. */
  count?: number;
  /** Lists to switch between inside a panel, each with how many it holds. */
  tabs?: { id: string; name: string; count?: number }[];
  tab?: string;
  onTab?: (id: string) => void;
  /** Called when the menu closes, however it was closed. */
  onShut?: () => void;
}) {
  const { button, menu, open, setOpen, show, hide, justShut } = usePop();
  const move = (e: React.KeyboardEvent) => {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to =
      e.key === "ArrowDown"
        ? Math.min(items.length - 1, at + 1)
        : e.key === "ArrowUp"
          ? Math.max(0, at - 1)
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? items.length - 1
              : -1;
    if (to < 0) return;
    e.preventDefault();
    items[to]?.focus();
  };
  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          onClick?.(e);
          const shut = justShut();
          if (open) hide();
          else if (!shut) show();
        }}
      >
        {children}
      </button>
      <div
        ref={menu}
        popover="auto"
        role="menu"
        aria-label={label}
        tabIndex={-1}
        className={panel ? "oi-pop is-panel" : "oi-pop"}
        onToggle={(e) => {
          setOpen(e.newState === "open");
          if (e.newState !== "open") onShut?.();
        }}
        onKeyDown={move}
        onClick={(e) => e.stopPropagation()}
      >
        {heading && (
          <span className="oi-pop-head">
            {heading}
            {count !== undefined && <b className="oi-num">{count}</b>}
          </span>
        )}
        {tabs && (
          <div className="oi-tray oi-tabs oi-pop-tabs" role="group" aria-label={label}>
            {tabs.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === tab} onClick={() => onTab?.(x.id)}>
                {x.name}
                {x.count !== undefined && x.count > 0 && <span className="oi-num">{x.count}</span>}
              </button>
            ))}
          </div>
        )}
        {actions.map((a) =>
          a.label ? (
            <span key={a.id ?? a.name} className="oi-pop-label" role="presentation">
              {a.name}
              {a.count !== undefined && <b className="oi-num">{a.count}</b>}
            </span>
          ) : (
            <button
              key={a.id ?? a.name + (a.note ?? "")}
              type="button"
              role="menuitem"
              className={[a.foot ? "is-foot" : "", a.unread ? "is-unread" : ""].join(" ").trim() || undefined}
              onClick={() => {
                hide();
                a.run();
              }}
            >
              {a.lead}
              <span className="oi-pop-text">
                <span className="oi-clip">{a.name}</span>
                {a.note && (
                  <span className="oi-sub">
                    {a.tone && <i className={`oi-dot ${a.tone}`} aria-hidden="true" />}
                    {a.note}
                  </span>
                )}
              </span>
              {a.meta && <span className="oi-pop-meta oi-num">{a.meta}</span>}
              {a.foot && <Icon name="right" size={13} stroke={2.2} />}
            </button>
          ),
        )}
        {actions.length === 0 && empty && (
          <span className="oi-pop-empty">
            {panel && (
              <i aria-hidden="true">
                <Icon name="check" size={16} stroke={2.2} />
              </i>
            )}
            {empty}
          </span>
        )}
      </div>
    </>
  );
}

export type Choice<V extends string> = {
  value: V;
  name: string;
  /** A small figure at the end of the row, such as how many orders the choice holds. */
  meta?: string;
  /** Something before the name, such as a channel's logo. */
  lead?: React.ReactNode;
  /** More words the search finds it by, such as its name in the other language. */
  also?: string;
};

/** Longer lists than this get a search box at the top. */
const SEARCH_FROM = 9;
/** The most choices laid out at once. Past this, typing finds the rest. */
const SHOWN_AT_MOST = 60;
/** Text as it is compared in a search: small letters, no accents. */
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

export default function Picker<V extends string>({
  label,
  value,
  choices,
  onChange,
  on = false,
  wide = false,
  heading,
  face,
  faceClass,
  searchLabel = "Search",
  noneLabel = "Nothing matches",
  unset,
}: {
  /** What is being chosen. Read out with the current choice; not shown. */
  label: string;
  value: V;
  choices: Choice<V>[];
  onChange: (value: V) => void;
  /** Outline the button in ink: this choice is narrowing what the screen shows. */
  on?: boolean;
  /** Fill the width on offer, as a form field does. */
  wide?: boolean;
  /** A small title over the choices, such as "Quick ranges". */
  heading?: string;
  /** What the button shows, when it is more than the chosen name. */
  face?: React.ReactNode;
  /** The button's own class, when it is not drawn as a field. */
  faceClass?: string;
  /** The words of the search box a long list gets, in the screen's language. */
  searchLabel?: string;
  noneLabel?: string;
  /** What the button says when the value is none of the choices: nothing is shown as chosen. */
  unset?: string;
}) {
  const id = useId();
  const { button, menu, open, setOpen, show: place, hide, justShut } = usePop();
  const [active, setActive] = useState(0);
  // A long list is narrowed by typing: by name, by the figure at the row's end (a customer's code), or by `also`.
  const searchable = choices.length >= SEARCH_FROM;
  const [query, setQuery] = useState("");
  const box = useRef<HTMLInputElement>(null);
  const all = choices;
  const q = plain(query.trim());
  if (searchable && q)
    choices = all.filter((c) => plain(`${c.name} ${c.meta ?? ""} ${c.also ?? ""}`).includes(q));
  const found = all.findIndex((c) => c.value === value);
  const nothing = found < 0 && unset !== undefined;
  const chosenAll = Math.max(0, found);
  // A very long list is not laid out whole: the first of what matches is shown, and typing narrows it. The one
  // already chosen is kept in sight.
  const matched = choices.length;
  if (matched > SHOWN_AT_MOST) {
    const first = choices.slice(0, SHOWN_AT_MOST);
    const kept = choices.find((c) => c.value === value);
    choices = kept && !first.includes(kept) ? [kept, ...first] : first;
  }
  const chosen = choices.findIndex((c) => c.value === value);
  const show = () => {
    setQuery("");
    setActive(chosenAll);
    place();
    // With a keyboard at hand the box is ready to type in. On a phone it waits for a tap, so the keyboard does
    // not cover the list before it has been seen.
    if (searchable && window.matchMedia("(pointer: fine)").matches) box.current?.focus();
  };
  const pick = (v: V) => {
    hide();
    button.current?.focus();
    if (v !== value) onChange(v);
  };

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const keys = (e: React.KeyboardEvent) => {
    const last = choices.length - 1;
    const typing = e.target === box.current;
    if (e.key === "ArrowDown") setActive((i) => Math.min(last, i + 1));
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (typing && e.key !== "Enter" && e.key !== "Tab") return;
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") {
      if (choices[active]) pick(choices[active].value);
    } else if (e.key === "Tab") {
      hide();
      return;
    } else if (e.key.length === 1 && searchable) {
      // A letter typed with the list in hand goes to the search box.
      box.current?.focus();
      return;
    } else if (e.key.length === 1) {
      // A letter jumps to the next choice that starts with it.
      const letter = e.key.toLocaleLowerCase();
      const order = [...choices.keys()].map((i) => (active + 1 + i) % choices.length);
      const hit = order.find((i) => choices[i].name.toLocaleLowerCase().startsWith(letter));
      if (hit !== undefined) setActive(hit);
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={faceClass ?? `oi-field oi-pick${on ? " is-on" : ""}${wide ? " is-wide" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          const shut = justShut();
          if (open) hide();
          else if (!shut) show();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
      >
        <span className="oi-sr">{label}: </span>
        {face ?? (
          <>
            <span className="oi-clip">{nothing ? unset : all[chosenAll].name}</span>
            <Icon name="down" size={13} stroke={2.2} />
          </>
        )}
      </button>
      <div
        ref={menu}
        popover="auto"
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${id}-${active}`}
        tabIndex={-1}
        className="oi-pop"
        onToggle={(e) => setOpen(e.newState === "open")}
        onKeyDown={keys}
      >
        {heading && <span className="oi-pop-head">{heading}</span>}
        {searchable && (
          <label className="oi-pop-search">
            <Icon name="search" size={14} />
            <input
              ref={box}
              type="search"
              value={query}
              placeholder={searchLabel}
              aria-label={searchLabel}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
            />
          </label>
        )}
        {choices.length === 0 && <span className="oi-pop-empty">{noneLabel}</span>}
        {choices.map((c, i) => (
          <div
            key={c.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={!nothing && i === chosen}
            className={i === active ? "is-active" : undefined}
            onPointerMove={() => setActive(i)}
            onClick={() => pick(c.value)}
          >
            {c.lead}
            <span>{c.name}</span>
            {c.meta !== undefined && <span className="oi-sub oi-num">{c.meta}</span>}
            {!nothing && i === chosen && <Icon name="check" size={13} stroke={2.4} />}
          </div>
        ))}
        {matched > choices.length && (
          <span className="oi-pop-empty oi-num" aria-hidden="true">
            … +{matched - choices.length}
          </span>
        )}
      </div>
    </>
  );
}
