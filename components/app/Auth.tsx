"use client";

// Signing in, signing up, a forgotten password and accepting an invite. The shape is Hellocard's: a brand panel
// beside the form on a wide screen, and on a phone the form under a small header with a way back.
// PROTOTYPE: nothing here checks an account. Every form leads on to the app, so the whole path can be walked.
import { useState } from "react";
import { COMPANY, TEAM } from "@/lib/app/data";
import { EMAIL, fill } from "@/lib/app/logic";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/app/el";
import Icon from "@/components/app/Icon";
import { Logo } from "@/components/app/parts";

export type Screen = "login" | "signup" | "forgot" | "invite";

export default function Auth({ lang, screen }: { lang: Lang; screen: Screen }) {
  const t = tr(lang, el);
  const home = lang === "el" ? "/el/app" : "/app";
  const site = lang === "el" ? "/el" : "/";
  const other = lang === "el" ? "/app" : "/el/app";
  const path = { login: "login", signup: "signup", forgot: "forgot-password", invite: "invite" }[screen];
  return (
    <div className="oi oi-auth">
      <aside className="oi-auth-art">
        <a href={site} className="oi-auth-brand">
          <Logo />
          Order Inbox
        </a>
        <div>
          <p className="oi-auth-line">{t("Every order finds its way.")}</p>
          <p className="oi-auth-sub">
            {t("Orders from Viber, WhatsApp and email, read and ready for SoftOne. You approve each one.")}
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="oi-auth-statue" src="/img/hermes.webp" alt="" width={895} height={835} />
        <span className="oi-auth-foot">© 2026 Order Inbox</span>
      </aside>
      <main className="oi-auth-form">
        <div className="oi-auth-inner">
          <div className="oi-auth-nav">
            <a
              className="oi-iconbtn"
              href={screen === "login" ? site : `${home}/login`}
              aria-label={t("Back")}
            >
              <Icon name="left" />
            </a>
            <a href={site} className="oi-auth-brand">
              <Logo />
              Order Inbox
            </a>
            <span />
          </div>
          {screen === "login" && <Login t={t} home={home} />}
          {screen === "signup" && <Signup t={t} home={home} />}
          {screen === "forgot" && <Forgot t={t} home={home} />}
          {screen === "invite" && <Invite t={t} home={home} lang={lang} />}
          <p className="oi-auth-sample">
            {t("This is a sample: no account is needed. Leave the fields empty and carry on.")}
          </p>
          <a className="oi-auth-lang" href={`${other}/${path}`} lang={lang === "el" ? "en" : "el"}>
            {lang === "el" ? "English" : "Ελληνικά"}
          </a>
        </div>
      </main>
    </div>
  );
}

type P = { t: ReturnType<typeof tr>; home: string };

/** One labelled field with its error under it. */
function Field({
  label,
  error,
  ...input
}: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="oi-auth-field">
      <span className="oi-label">{label}</span>
      <span className={error ? "oi-field is-wrong" : "oi-field"}>
        <input {...input} aria-invalid={Boolean(error)} />
      </span>
      {error && (
        <span className="oi-wrong" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
const leave = (to: string) => window.location.assign(to);
/** An address someone typed must look like one; an empty field passes, because this is a sample. */
const wrongEmail = (email: string) => email.trim() !== "" && !EMAIL.test(email.trim());

function Login({ t, home }: P) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (wrongEmail(email)) return setError(t("Enter a valid email address"));
        setBusy(true);
        leave(home);
      }}
    >
      <h1>{t("Welcome back")}</h1>
      <p className="oi-auth-note">{t("Log in to check and send today’s orders.")}</p>
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
      />
      <Field
        label={t("Password")}
        type="password"
        autoComplete="current-password"
        placeholder={t("Your password")}
      />
      <div className="oi-auth-right">
        <a className="oi-textlink" href={`${home}/forgot-password`}>
          {t("Forgot password?")}
        </a>
      </div>
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy}>
        {busy ? t("Logging in…") : t("Log in")}
      </button>
      <p className="oi-auth-alt">
        <span className="oi-sub">{t("New to Order Inbox?")}</span>{" "}
        <a className="oi-textlink" href={`${home}/signup`}>
          {t("Create an account")}
        </a>
      </p>
    </form>
  );
}

function Signup({ t, home }: P) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (wrongEmail(email)) return setError(t("Enter a valid email address"));
        setBusy(true);
        // A new account starts as a new workspace sees the app: the three first steps.
        leave(`${home}?new=1`);
      }}
    >
      <h1>{t("Create your account")}</h1>
      <p className="oi-auth-note">{t("Set up your order desk. It takes three short steps after this.")}</p>
      <Field label={t("Your name")} type="text" autoComplete="name" placeholder={t("First and last name")} />
      <Field
        label={t("Company")}
        type="text"
        autoComplete="organization"
        placeholder={t("Your company’s name")}
      />
      <Field
        label={t("Work email")}
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
      />
      <Field
        label={t("Password")}
        type="password"
        autoComplete="new-password"
        placeholder={t("At least 8 characters")}
      />
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy}>
        {busy ? t("Creating…") : t("Create account")}
      </button>
      <p className="oi-auth-alt">
        <span className="oi-sub">{t("Already have an account?")}</span>{" "}
        <a className="oi-textlink" href={`${home}/login`}>
          {t("Log in")}
        </a>
      </p>
    </form>
  );
}

function Forgot({ t, home }: P) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sent">("idle");
  const [error, setError] = useState("");
  return (
    <>
      <h1>{t("Reset your password")}</h1>
      <p className="oi-auth-note">{t("We’ll email you a link to choose a new one.")}</p>
      {state === "sent" ? (
        <p className="oi-auth-notice" role="status">
          {email.trim()
            ? fill(t("If there’s an account for {email}, a reset link is on its way. Check your inbox."), {
                email: email.trim(),
              })
            : t("If there’s an account for that address, a reset link is on its way. Check your inbox.")}
        </p>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (wrongEmail(email)) return setError(t("Enter a valid email address"));
            setError("");
            setState("sent"); // the same message whether or not the account exists
          }}
        >
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="oi-btn is-ink is-big">
            {t("Email me a reset link")}
          </button>
        </form>
      )}
      <p className="oi-auth-alt">
        <a className="oi-textlink" href={`${home}/login`}>
          {t("Back to log in")}
        </a>
      </p>
    </>
  );
}

function Invite({ t, home, lang }: P & { lang: Lang }) {
  const [busy, setBusy] = useState(false);
  const owner = TEAM.find((m) => m.role === "owner")!.name![lang];
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        leave(home);
      }}
    >
      <h1>{fill(t("Join {company}"), { company: COMPANY })}</h1>
      <p className="oi-auth-note">
        {fill(
          t("{name} invited you to the order desk as an approver. Add your name and choose a password."),
          {
            name: owner,
          },
        )}
      </p>
      <Field label={t("Your name")} type="text" autoComplete="name" placeholder={t("First and last name")} />
      <Field
        label={t("Password")}
        type="password"
        autoComplete="new-password"
        placeholder={t("At least 8 characters")}
      />
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy}>
        {busy ? t("Joining…") : t("Join the team")}
      </button>
      <p className="oi-auth-alt">
        <span className="oi-sub">{t("Not expecting this?")}</span>{" "}
        <a className="oi-textlink" href={`${home}/login`}>
          {t("Log in to another account")}
        </a>
      </p>
    </form>
  );
}
