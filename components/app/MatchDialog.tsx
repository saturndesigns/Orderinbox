"use client";

// "Which product?": a person settles a line the AI was unsure of, or could not find in the product list.
import { useState } from "react";
import type { Lang, T } from "@/lib/i18n";
import { PRODUCTS, UNITS, product, type Line, type Order, type UnitId } from "@/lib/app/data";
import { fill, parseQty, qtyText, searchProducts } from "@/lib/app/logic";
import Icon from "@/components/app/Icon";
import { useLast, useModal } from "@/components/app/OrderDrawer";

export type Choice = {
  productId: string;
  qty: number;
  unit: UnitId;
  forCustomer: boolean;
  forEveryone: boolean;
};
type Target = { order: Order; line: Line };

export default function MatchDialog({
  target,
  lang,
  t,
  onUse,
  onClose,
}: {
  target: Target | null;
  lang: Lang;
  t: T;
  onUse: (choice: Choice) => void;
  onClose: () => void;
}) {
  const modal = useModal(target !== null, onClose);
  const shown = useLast(target);
  return (
    <dialog className="oi-dialog" aria-labelledby="oi-match-title" {...modal}>
      {/* The key starts the form afresh for each line. */}
      {shown && (
        <Form
          key={`${shown.order.id}/${shown.line.id}`}
          {...shown}
          lang={lang}
          t={t}
          onUse={onUse}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

function Form({
  line,
  lang,
  t,
  onUse,
  onClose,
}: Target & { lang: Lang; t: T; onUse: (choice: Choice) => void; onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(line.productId ?? line.options[0]?.productId ?? null);
  const [qty, setQty] = useState(qtyText(line.qty, lang));
  const [unit, setUnit] = useState<UnitId>(line.unit);
  const [forCustomer, setForCustomer] = useState(true);
  const [forEveryone, setForEveryone] = useState(false);
  const [query, setQuery] = useState("");
  const [tried, setTried] = useState(false);

  const searching = query.trim() !== "";
  const found = searching ? searchProducts(query, lang, PRODUCTS).slice(0, 6) : [];
  const cards = searching
    ? found.map((x) => ({ id: x.id, sub: x.id }))
    : line.options.map((o) => ({
        id: o.productId,
        sub:
          o.times === 0
            ? t("never ordered")
            : o.times === 1
              ? t("ordered once")
              : fill(t("ordered {n} times"), { n: o.times }),
      }));
  const amount = parseQty(qty);
  const wrong = tried && amount === null;

  return (
    <form
      style={{ display: "contents" }}
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (picked && amount !== null)
          onUse({ productId: picked, qty: amount, unit, forCustomer, forEveryone });
      }}
    >
      <header className="oi-sheet-head">
        <span className="oi-tile is-32 g-amber" aria-hidden="true">
          <Icon name="box" size={17} stroke={2.2} />
        </span>
        <div>
          <h2 id="oi-match-title">{t("Which product?")}</h2>
          <span className="oi-sub">
            {t("The customer wrote")} <mark>{line.said[lang]}</mark>
          </span>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>

      <div className="oi-sheet-body">
        <label className="oi-field">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            // Enter in the search box must not submit the form and settle the line.
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder={t("Search all products")}
            aria-label={t("Search all products")}
            autoComplete="off"
          />
        </label>

        {(cards.length > 0 || searching) && (
          <span className="oi-label">{searching ? t("Results") : t("Best matches")}</span>
        )}
        {cards.length > 0 ? (
          <div
            className="oi-options"
            role="radiogroup"
            aria-label={searching ? t("Results") : t("Best matches")}
          >
            {cards.map((c) => (
              <label key={c.id} className="oi-option">
                <span>
                  <b>{product(c.id)!.name[lang]}</b>
                  <input
                    type="radio"
                    name="product"
                    value={c.id}
                    checked={picked === c.id}
                    onChange={() => setPicked(c.id)}
                  />
                </span>
                <span className={searching ? "oi-sub oi-mono" : "oi-sub"}>{c.sub}</span>
              </label>
            ))}
          </div>
        ) : searching ? (
          <span className="oi-sub">{t("No product matches")}</span>
        ) : (
          <span className="oi-sub">{t("Not in the product list")}</span>
        )}

        <span className="oi-label">{t("Remember")}</span>
        <label className="oi-check">
          <input type="checkbox" checked={forCustomer} onChange={(e) => setForCustomer(e.target.checked)} />
          <span>
            <b>{t("Remember for this customer")}</b>
            <span className="oi-sub">{t("Used the next time they write this")}</span>
          </span>
        </label>
        <label className="oi-check">
          <input type="checkbox" checked={forEveryone} onChange={(e) => setForEveryone(e.target.checked)} />
          <span>
            <b>{t("Remember for every customer")}</b>
            <span className="oi-sub">{t("Use with care: others may mean something else")}</span>
          </span>
        </label>

        <div className="oi-pair">
          <label>
            <span className="oi-label">{t("Quantity")}</span>
            <span className={wrong ? "oi-field is-wrong" : "oi-field"}>
              <input
                type="text"
                inputMode="decimal"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                aria-invalid={wrong}
                aria-describedby={wrong ? "oi-qty-wrong" : undefined}
                autoComplete="off"
              />
            </span>
          </label>
          <label>
            <span className="oi-label">{t("Unit")}</span>
            <span className="oi-field">
              <select value={unit} onChange={(e) => setUnit(e.target.value as UnitId)}>
                {(Object.keys(UNITS) as UnitId[]).map((u) => (
                  <option key={u} value={u}>
                    {UNITS[u].long[lang]}
                  </option>
                ))}
              </select>
              <Icon name="down" size={13} stroke={2.2} />
            </span>
          </label>
        </div>
        {wrong && (
          <span id="oi-qty-wrong" className="oi-wrong" role="alert">
            {t("Enter a quantity above zero")}
          </span>
        )}
      </div>

      <footer className="oi-sheet-foot">
        <span className="oi-sub oi-mono" style={{ fontSize: 11.5 }}>
          {picked ?? ""}
        </span>
        <span>
          <button type="button" className="oi-btn is-quiet" onClick={onClose}>
            {t("Cancel")}
          </button>
          <button type="submit" className="oi-btn is-ink" disabled={!picked}>
            <Icon name="check" />
            {t("Use this product")}
          </button>
        </span>
      </footer>
    </form>
  );
}
