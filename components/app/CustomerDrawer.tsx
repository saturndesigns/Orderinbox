"use client";

// One customer: who they are in the ERP and every order they have placed, newest first.
import type { Customer, Order } from "@/lib/app/data";
import { fill, momentOf, statusOf } from "@/lib/app/logic";
import { useApp } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { useLast, useModal } from "@/components/app/OrderDrawer";
import { SourceTile, StatusBadge, sourceName } from "@/components/app/parts";

/** All of a customer's orders, today's and earlier ones, newest first. */
export function ordersOf(code: string, orders: Order[], history: Order[]) {
  return [...orders, ...history]
    .filter((o) => o.customer.code === code)
    .sort((a, b) => momentOf(b).localeCompare(momentOf(a)));
}
/** The channel most of a customer's orders came by. */
export function usualSource(list: Order[]) {
  const tally = new Map<Order["source"], number>();
  for (const o of list) tally.set(o.source, (tally.get(o.source) ?? 0) + 1);
  return [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export default function CustomerDrawer({
  customer,
  onClose,
}: {
  customer: Customer | null;
  onClose: () => void;
}) {
  const { lang, t, orders, history, open, dayText } = useApp();
  const modal = useModal(customer !== null, onClose);
  const c = useLast(customer);
  const list = c ? ordersOf(c.code, orders, history) : [];
  const usual = usualSource(list);
  return (
    <dialog className="oi-drawer" aria-labelledby="oi-customer-title" {...modal}>
      {c && (
        <>
          <header className="oi-sheet-head">
            <i className="oi-initial is-32" aria-hidden="true">
              {c.name[lang][0]}
            </i>
            <div>
              <h2 id="oi-customer-title">{c.name[lang]}</h2>
              <span className="oi-sub oi-num">{c.code}</span>
            </div>
            <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={onClose}>
              <Icon name="close" />
            </button>
          </header>
          <div className="oi-sheet-body">
            <dl className="oi-facts">
              <div>
                <dt>{t("Orders")}</dt>
                <dd className="oi-num">{list.length}</dd>
              </div>
              {usual && (
                <div>
                  <dt>{t("Usual channel")}</dt>
                  <dd>{sourceName(usual, t)}</dd>
                </div>
              )}
              {list[0] && (
                <div>
                  <dt>{t("Last order")}</dt>
                  <dd className="oi-num">{dayText(momentOf(list[0]))}</dd>
                </div>
              )}
            </dl>
            <hr className="oi-rule" />
            <h3>{t("Order history")}</h3>
            {list.length === 0 ? (
              <span className="oi-sub">{t("No orders yet")}</span>
            ) : (
              <ul className="oi-lines">
                {list.map((o) => (
                  <li key={o.id}>
                    {/* Opens the order on top of this panel; closing it comes back here. */}
                    <button type="button" className="oi-line is-order" onClick={() => open(o.id)}>
                      <SourceTile source={o.source} />
                      <span className="oi-line-name">
                        <span className="oi-clip oi-num">{dayText(momentOf(o))}</span>
                        <span className="oi-sub oi-clip oi-num">
                          {o.erpNo ?? o.id} ·{" "}
                          {fill(t(o.lines.length === 1 ? "{n} line" : "{n} lines"), { n: o.lines.length })}
                        </span>
                      </span>
                      <StatusBadge status={statusOf(o)} t={t} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
