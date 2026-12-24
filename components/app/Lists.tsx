"use client";

// Customers and products: what the app knows from the ERP, with what it has learned on top.
import { PRODUCTS, UNITS, type UnitId } from "@/lib/app/data";
import { fill, momentOf, orderedToday, qtyText, statusOf } from "@/lib/app/logic";
import { Empty, ListSearch, PageHead, Pager, Steady, ViewLink, useApp, usePages } from "@/components/app/app";
import { ordersOf, usualSource } from "@/components/app/CustomerDrawer";
import { SourceTile, StatusBadge, sourceName } from "@/components/app/parts";

/** The letter shown beside a name: its first, skipping a leading "The" or Greek article. */
const initial = (name: string) => (name.replace(/^(the|ο|η|το|οι|τα)\s+/i, "")[0] ?? "").toLocaleUpperCase();

export function Customers() {
  const { lang, t, orders, history, customers, query, setQuery, openCustomer, dayText } = useApp();
  const q = query.trim().toLocaleLowerCase(lang);
  const all = [...customers].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  const listed = all.filter(
    (c) => !q || c.name[lang].toLocaleLowerCase(lang).includes(q) || c.code.toLowerCase().includes(q),
  );
  const { rows, at, pages, setPage } = usePages(listed, 10, q);
  /** What the list shows for a customer: all their orders, the channel they mostly use, and today's order if any. */
  const facts = (code: string) => {
    const list = ordersOf(code, orders, history);
    return { list, usual: usualSource(list), today: orders.find((o) => o.customer.code === code) };
  };
  const count = (n: number) => fill(t(n === 1 ? "{n} order" : "{n} orders"), { n });

  return (
    <>
      <PageHead
        title={t("Customers")}
        note={t("The customers Order Inbox can recognise, with every order each has placed.")}
      />
      <section className="oi-card oi-queue" aria-label={t("Customers")}>
        {all.length === 0 ? (
          <NothingYet title={t("No customers yet")} />
        ) : (
          <>
            <div className="oi-queue-head">
              <div>
                <h2>{t("Customers")}</h2>
                <span className="oi-sub oi-num">
                  {fill(t("{a} of {b}"), { a: rows.length, b: listed.length })}
                </span>
              </div>
              <div className="oi-queue-tools">
                <ListSearch label={t("Search customers")} />
              </div>
            </div>
            <Steady of={String(all.length)}>
              {rows.length === 0 ? (
                <Empty title={t("Nothing matches")} note={t("Try other words or clear the search.")}>
                  <button type="button" className="oi-btn" onClick={() => setQuery("")}>
                    {t("Clear")}
                  </button>
                </Empty>
              ) : (
                <>
                  <div className="oi-tablewrap">
                    <table className="oi-tb">
                      <thead>
                        <tr>
                          <th scope="col" style={{ width: "30%" }}>
                            {t("Customer")}
                          </th>
                          <th scope="col" className="oi-drop" style={{ width: "18%" }}>
                            {t("Usual channel")}
                          </th>
                          <th scope="col" style={{ width: "12%" }}>
                            {t("Orders")}
                          </th>
                          <th scope="col" style={{ width: "20%" }}>
                            {t("Last order")}
                          </th>
                          <th scope="col" style={{ width: "20%" }}>
                            {t("Today")}
                          </th>
                        </tr>
                      </thead>
                      <tbody key={`${q}/${at}`}>
                        {rows.map((c, i) => {
                          const { list, usual, today } = facts(c.code);
                          return (
                            <tr
                              key={c.code}
                              style={{ ["--i" as string]: i }}
                              onClick={() => openCustomer(c.code)}
                            >
                              <td>
                                <div className="oi-who">
                                  <i className="oi-initial" aria-hidden="true">
                                    {initial(c.name[lang])}
                                  </i>
                                  <span>
                                    <button type="button" className="oi-open oi-clip">
                                      {c.name[lang]}
                                    </button>
                                    <span className="oi-sub oi-num">{c.code}</span>
                                  </span>
                                </div>
                              </td>
                              <td className="oi-drop">
                                {usual && (
                                  <div className="oi-who">
                                    <SourceTile source={usual} />
                                    <span>{sourceName(usual, t)}</span>
                                  </div>
                                )}
                              </td>
                              <td className="oi-num">{list.length}</td>
                              <td className="oi-num">{list[0] ? dayText(momentOf(list[0])) : "–"}</td>
                              <td>
                                {today ? (
                                  <StatusBadge status={statusOf(today)} t={t} />
                                ) : (
                                  <span className="oi-sub">–</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <ul className="oi-rows">
                    {rows.map((c) => {
                      const { list, today } = facts(c.code);
                      return (
                        <li key={c.code}>
                          <button type="button" className="oi-row" onClick={() => openCustomer(c.code)}>
                            <i className="oi-initial is-32" aria-hidden="true">
                              {initial(c.name[lang])}
                            </i>
                            <span>
                              <b className="oi-clip">{c.name[lang]}</b>
                              <span className="oi-sub oi-num">
                                {c.code} · {count(list.length)}
                              </span>
                            </span>
                            <span>
                              {today && <StatusBadge status={statusOf(today)} t={t} />}
                              <span className="oi-sub oi-num">
                                {list[0] ? dayText(momentOf(list[0])) : ""}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </Steady>
            <div className="oi-queue-foot">
              <span className="oi-sub oi-num">{fill(t("{n} customers"), { n: listed.length })}</span>
              <Pager at={at} pages={pages} setPage={setPage} />
            </div>
          </>
        )}
      </section>
    </>
  );
}

export function Products() {
  const { lang, t, orders, loaded, aliases, query, setQuery, sample } = useApp();
  const q = query.trim().toLocaleLowerCase(lang);
  const all = loaded ? PRODUCTS : [];
  const today = orderedToday(orders);
  /** The everyday word for the product, then anything a person has asked the app to remember. */
  const wordsFor = (id: string, short: string) => [
    short,
    ...aliases
      // Words the product already goes by need no second mention.
      .filter((a) => a.productId === id && a.words !== short)
      .map((a) => (a.customer ? `${a.words} · ${a.customer.name[lang]}` : a.words)),
  ];
  const listed = all.filter(
    (p) =>
      !q ||
      [p.name[lang], p.id, ...wordsFor(p.id, p.short[lang])].some((s) =>
        s.toLocaleLowerCase(lang).includes(q),
      ),
  );
  const { rows, at, pages, setPage } = usePages(listed, 10, q);
  const amount = (id: string) =>
    [...(today.get(id) ?? [])]
      .map(([u, n]) => `${qtyText(n, lang)} ${UNITS[u as UnitId].short[lang]}`)
      .join(" · ");

  return (
    <>
      <PageHead
        title={t("Products")}
        note={
          loaded
            ? fill(
                t(
                  "The {n} products ordered most, of the {total} in your list, and the words customers use for each.",
                ),
                {
                  n: all.length,
                  total: sample.products.toLocaleString(lang === "el" ? "el-GR" : "en-GB"),
                },
              )
            : t("Your product list, and the words customers use for each product.")
        }
      />
      <section className="oi-card oi-queue" aria-label={t("Products")}>
        {all.length === 0 ? (
          <NothingYet title={t("No products yet")} />
        ) : (
          <>
            <div className="oi-queue-head">
              <div>
                <h2>{t("Products")}</h2>
                <span className="oi-sub oi-num">
                  {fill(t("{a} of {b}"), { a: rows.length, b: listed.length })}
                </span>
              </div>
              <div className="oi-queue-tools">
                <ListSearch label={t("Search products")} />
              </div>
            </div>
            <Steady of={String(all.length)}>
              {rows.length === 0 ? (
                <Empty title={t("Nothing matches")} note={t("Try other words or clear the search.")}>
                  <button type="button" className="oi-btn" onClick={() => setQuery("")}>
                    {t("Clear")}
                  </button>
                </Empty>
              ) : (
                <>
                  <div className="oi-tablewrap">
                    <table className="oi-tb">
                      <thead>
                        <tr>
                          <th scope="col" style={{ width: "30%" }}>
                            {t("Product")}
                          </th>
                          <th scope="col" style={{ width: "14%" }}>
                            {t("Code")}
                          </th>
                          <th scope="col" className="oi-drop" style={{ width: "12%" }}>
                            {t("Unit")}
                          </th>
                          <th scope="col" style={{ width: "28%" }}>
                            {t("Also called")}
                          </th>
                          <th scope="col" style={{ width: "16%" }}>
                            {t("Ordered today")}
                          </th>
                        </tr>
                      </thead>
                      <tbody key={`${q}/${at}`}>
                        {rows.map((p, i) => (
                          <tr key={p.id} className="is-static" style={{ ["--i" as string]: i }}>
                            <td>
                              <b className="oi-open oi-clip" style={{ display: "block" }}>
                                {p.name[lang]}
                              </b>
                            </td>
                            <td className="oi-mono oi-code-cell">{p.id}</td>
                            <td className="oi-drop">{UNITS[p.unit].long[lang]}</td>
                            <td>
                              <span className="oi-words">
                                {wordsFor(p.id, p.short[lang]).map((w) => (
                                  <span key={w} className="oi-word oi-clip">
                                    {w}
                                  </span>
                                ))}
                              </span>
                            </td>
                            <td className="oi-num">{amount(p.id) || <span className="oi-sub">–</span>}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="oi-rows">
                    {rows.map((p) => (
                      <li key={p.id}>
                        <div className="oi-row">
                          <span>
                            <b className="oi-clip">{p.name[lang]}</b>
                            <span className="oi-sub oi-clip">
                              <span className="oi-mono">{p.id}</span> ·{" "}
                              {wordsFor(p.id, p.short[lang]).join(", ")}
                            </span>
                          </span>
                          <span>
                            <b className="oi-num">{amount(p.id) || "–"}</b>
                            <span className="oi-sub">{UNITS[p.unit].long[lang]}</span>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Steady>
            <div className="oi-queue-foot">
              <span className="oi-sub oi-num">{fill(t("{n} products"), { n: listed.length })}</span>
              <Pager at={at} pages={pages} setPage={setPage} />
            </div>
          </>
        )}
      </section>
    </>
  );
}

/** A new workspace: nothing has been brought in from the ERP yet, so say how it gets here. */
function NothingYet({ title }: { title: string }) {
  const { t } = useApp();
  return (
    <Empty icon="sync" title={title} note={t("They arrive when you import a file or connect SoftOne.")}>
      <ViewLink to="softone" className="oi-btn">
        {t("Connect SoftOne")}
      </ViewLink>
    </Empty>
  );
}
