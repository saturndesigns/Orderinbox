"use client";

// A dropdown from the design system: a field-shaped button that opens the system's menu of choices.
// The menu is a popover, so it sits above cards and dialogs and nothing can cut it off; the browser
// closes it on Escape or a click elsewhere and hands focus back to the button.
import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/app/Icon";

export type Choice<V extends string> = {
  value: V;
  name: string;
  /** A small figure at the end of the row, such as how many orders the choice holds. */
  meta?: string;
  /** Something before the name, such as a channel's logo. */
  lead?: React.ReactNode;
};

export default function Picker<V extends string>({
  label,
  value,
  choices,
  onChange,
  on = false,
  wide = false,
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
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const chosen = Math.max(
    0,
    choices.findIndex((c) => c.value === value),
  );

  const hide = () => {
    if (menu.current?.matches(":popover-open")) menu.current.hidePopover();
  };
  const show = () => {
    const m = menu.current;
    const b = button.current;
    if (!m || !b) return;
    setActive(chosen);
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
  const pick = (v: V) => {
    hide();
    button.current?.focus();
    if (v !== value) onChange(v);
  };

  // The menu is placed once, when it opens. If the page moves under it, it closes instead of drifting.
  useEffect(() => {
    if (!open) return;
    const moved = (e: Event) => {
      if (e.target instanceof Node && menu.current?.contains(e.target)) return;
      hide();
    };
    window.addEventListener("resize", moved);
    window.addEventListener("scroll", moved, true);
    return () => {
      window.removeEventListener("resize", moved);
      window.removeEventListener("scroll", moved, true);
    };
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const keys = (e: React.KeyboardEvent) => {
    const last = choices.length - 1;
    if (e.key === "ArrowDown") setActive((i) => Math.min(last, i + 1));
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") pick(choices[active].value);
    else if (e.key === "Tab") {
      hide();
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
        className={`oi-field oi-pick${on ? " is-on" : ""}${wide ? " is-wide" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
      >
        <span className="oi-sr">{label}: </span>
        <span className="oi-clip">{choices[chosen].name}</span>
        <Icon name="down" size={13} stroke={2.2} />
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
        {choices.map((c, i) => (
          <div
            key={c.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === chosen}
            className={i === active ? "is-active" : undefined}
            onPointerMove={() => setActive(i)}
            onClick={() => pick(c.value)}
          >
            {c.lead}
            <span>{c.name}</span>
            {c.meta !== undefined && <span className="oi-sub oi-num">{c.meta}</span>}
            {i === chosen && <Icon name="check" size={13} stroke={2.4} />}
          </div>
        ))}
      </div>
    </>
  );
}
