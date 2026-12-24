"use client";

// "Your settings": what one person chooses for themselves. Language is the first of them.
import { LANGS, type Lang, type T } from "@/lib/i18n";
import { SHAPES, SIZES, type L, type Size } from "@/lib/app/data";
import Icon from "@/components/app/Icon";
import { useModal } from "@/components/app/OrderDrawer";
import { fill } from "@/lib/app/logic";

export default function SettingsDialog({
  open,
  lang,
  t,
  query,
  home,
  size,
  onSize,
  onClose,
  me,
  user,
}: {
  /** The person at the desk. */
  user: { name: L; initial: L };
  /** Who is signed in for real, with their company and its order address. Null: nobody, or accounts are off. */
  me: { email: string; name: string; supplier: string | null; address: string | null } | null;
  open: boolean;
  lang: Lang;
  t: T;
  /** Kept on the address when the language changes, so a new workspace stays new. */
  query: string;
  /** The app's own address in this language: "/app" or "/el/app". */
  home: string;
  /** How big a supplier the sample describes, and the way to change it. */
  size: Size;
  onSize: (size: Size) => void;
  onClose: () => void;
}) {
  const modal = useModal(open, onClose);
  return (
    <dialog className="oi-dialog is-narrow" aria-labelledby="oi-settings-title" {...modal}>
      <header className="oi-sheet-head">
        <span className="oi-avatar" aria-hidden="true">
          {user.initial[lang]}
        </span>
        <div>
          <h2 id="oi-settings-title">{t("Your settings")}</h2>
          <span className="oi-sub">{user.name[lang]}</span>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      <div className="oi-sheet-body">
        <span className="oi-label" id="oi-language-label">
          {t("Language")}
        </span>
        {/* Each language has its own address, so choosing one is a link. Each is named in its own language. */}
        <div className="oi-pair" role="group" aria-labelledby="oi-language-label">
          {LANGS.map((l) => (
            <a
              key={l.lang}
              className="oi-option"
              href={`${l.lang === "el" ? "/el/app" : "/app"}${query}`}
              lang={l.lang}
              hrefLang={l.lang}
              aria-current={l.lang === lang ? "true" : undefined}
            >
              <span>
                <b>{l.name}</b>
                <span className="oi-radio" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
        <hr className="oi-rule" />
        {/* For whoever is showing the prototype: the same screens with the figures of a smaller or larger supplier. */}
        <span className="oi-label" id="oi-size-label">
          {t("Sample supplier")}
        </span>
        <div className="oi-options" role="group" aria-labelledby="oi-size-label">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              className="oi-option"
              aria-pressed={s === size}
              aria-current={s === size ? "true" : undefined}
              onClick={() => onSize(s)}
            >
              <span>
                <b>{s === "small" ? t("Small") : s === "medium" ? t("Medium") : t("Large")}</b>
                <span className="oi-radio" aria-hidden="true" />
              </span>
              <span className="oi-sub oi-num">
                {t("About {a} orders a day · {b} customers · {c} products")
                  .replace("{a}", String(SHAPES[s].perDay))
                  .replace("{b}", String(SHAPES[s].customers))
                  .replace("{c}", SHAPES[s].products.toLocaleString(lang === "el" ? "el-GR" : "en-GB"))}
              </span>
            </button>
          ))}
        </div>
        <span className="oi-sub">
          {t("The figures on every screen change to match. Today’s orders start again.")}
        </span>
        <hr className="oi-rule" />
        {me ? (
          <form method="post" action="/auth/signout" className="oi-me">
            <span className="oi-sub">
              {fill(t("Signed in as {email}"), { email: me.email })}
              {me.supplier && ` · ${me.supplier}`}
              {me.address && (
                <>
                  <br />
                  <span className="oi-mono">{me.address}</span>
                </>
              )}
            </span>
            <button type="submit" className="oi-btn">
              <Icon name="out" size={14} />
              {t("Log out")}
            </button>
          </form>
        ) : (
          <div>
            <a className="oi-btn" href={`${home}/login`}>
              <Icon name="out" size={14} />
              {t("Log out")}
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}
