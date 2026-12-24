"use client";

// "Your settings": what one person chooses for themselves. Language is the first of them.
import { LANGS, type Lang, type T } from "@/lib/i18n";
import { USER } from "@/lib/app/data";
import Icon from "@/components/app/Icon";
import { useModal } from "@/components/app/OrderDrawer";

export default function SettingsDialog({
  open,
  lang,
  t,
  query,
  home,
  onClose,
}: {
  open: boolean;
  lang: Lang;
  t: T;
  /** Kept on the address when the language changes, so a new workspace stays new. */
  query: string;
  /** The app's own address in this language: "/app" or "/el/app". */
  home: string;
  onClose: () => void;
}) {
  const modal = useModal(open, onClose);
  return (
    <dialog className="oi-dialog is-narrow" aria-labelledby="oi-settings-title" {...modal}>
      <header className="oi-sheet-head">
        <span className="oi-avatar" aria-hidden="true">
          {USER.initial[lang]}
        </span>
        <div>
          <h2 id="oi-settings-title">{t("Your settings")}</h2>
          <span className="oi-sub">{USER.name[lang]}</span>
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
        <div>
          <a className="oi-btn" href={`${home}/login`}>
            <Icon name="out" size={14} />
            {t("Log out")}
          </a>
        </div>
      </div>
    </dialog>
  );
}
