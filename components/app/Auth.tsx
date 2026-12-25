"use client";

// Signing in, signing up, a forgotten password and accepting an invite. The shape is Hellocard's: a brand panel
// beside the form on a wide screen, and on a phone the form under a small header with a way back.
// With Supabase set up, logging in and signing up are real: the code is Hellocard's, reworded. Without it, and
// for a forgotten password and an invite still, every form leads on to the app, so the whole path can be walked.
import { useEffect, useRef, useState } from "react";
import { recordSignIn } from "@/app/auth/actions";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { googleSignInEnabled, safeNext, supabaseConfig } from "@/lib/supabase/config";
import { COMPANY, TEAM } from "@/lib/app/data";
import { EMAIL, fill } from "@/lib/app/logic";
import { tr, type Lang } from "@/lib/i18n";
import el from "@/i18n/app/el";
import Icon from "@/components/app/Icon";
import { Logo } from "@/components/app/parts";

export type Screen = "login" | "signup" | "forgot" | "invite" | "linked" | "newpass";

export default function Auth({ lang, screen }: { lang: Lang; screen: Screen }) {
  const t = tr(lang, el);
  const home = lang === "el" ? "/el/app" : "/app";
  const site = lang === "el" ? "/el" : "/";
  const other = lang === "el" ? "/app" : "/el/app";
  const path = {
    login: "login",
    signup: "signup",
    forgot: "forgot-password",
    invite: "invite",
    linked: "linked",
    newpass: "new-password",
  }[screen];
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
          {screen === "invite" &&
            (REAL ? <Join t={t} home={home} /> : <Invite t={t} home={home} lang={lang} />)}
          {screen === "linked" && <Linked t={t} home={home} />}
          {screen === "newpass" && <NewPassword t={t} home={home} />}
          {!REAL && screen !== "linked" && (
            <p className="oi-auth-sample">
              {t("This is a sample: no account is needed. Leave the fields empty and carry on.")}
            </p>
          )}
          {/* The page a confirmation link opens carries its secret in the address, so it offers no other address. */}
          {screen !== "linked" && screen !== "newpass" && !(REAL && screen === "invite") && (
            <a className="oi-auth-lang" href={`${other}/${path}`} lang={lang === "el" ? "en" : "el"}>
              {lang === "el" ? "English" : "Ελληνικά"}
            </a>
          )}
        </div>
      </main>
    </div>
  );
}

type P = { t: ReturnType<typeof tr>; home: string };
/** Whether accounts are real here. Decided when the site is built. */
const REAL = supabaseConfig() !== null;

/** Sign in with Google, by way of Supabase. Shown once the Google provider has been set up. */
function Google({ t, home }: P) {
  if (!REAL || !googleSignInEnabled()) return null;
  return (
    <>
      <p className="oi-auth-or">{t("or")}</p>
      <button
        type="button"
        className="oi-btn is-big"
        onClick={() =>
          createSupabaseBrowser()?.auth.signInWithOAuth({
            provider: "google",
            options: {
              redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(home)}`,
            },
          })
        }
      >
        {t("Continue with Google")}
      </button>
    </>
  );
}

/**
 * The step after signing up. The email carries a link and no code, so this says only that: open the link, then
 * log in. (A code to type comes back when the emails are sent from Order Inbox's own address.)
 */
function Confirm({ t, home, email, back }: P & { email: string; back: () => void }) {
  return (
    <div>
      <h1>{t("Confirm your email")}</h1>
      <p className="oi-auth-note">
        {fill(t("We sent an email to {email}. Open the link in it, then log in here."), { email })}
      </p>
      <a className="oi-btn is-ink is-big" href={`${home}/login`}>
        {t("Log in")}
      </a>
      <p className="oi-auth-alt">
        <button type="button" className="oi-textlink" onClick={back}>
          {t("Back")}
        </button>
      </p>
    </div>
  );
}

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
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [wrong, setWrong] = useState("");
  const [busy, setBusy] = useState(false);
  // A link that didn't work sends people back here saying so (/app/login?error=link). Read once the page is
  // in the browser, so what the server drew and what the browser draws first are the same.
  const [failed, setFailed] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    const said = new URLSearchParams(window.location.search);
    setFailed(said.get("error"));
    setConfirmed(said.has("confirmed"));
  }, []);
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (wrongEmail(email)) return setError(t("Enter a valid email address"));
        const supabase = createSupabaseBrowser();
        if (!supabase) {
          setBusy(true);
          return leave(home);
        }
        setError(email.trim() ? "" : t("Enter a valid email address"));
        setWrong(password ? "" : t("Enter your password"));
        if (!email.trim() || !password) return;
        setBusy(true);
        const res = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (res.error) {
          setBusy(false);
          return setWrong(
            !res.error.status
              ? t("We couldn’t reach the server. Check your connection and try again.")
              : res.error.status === 429
                ? t("Too many attempts. Wait a minute and try again.")
                : res.error.code === "email_not_confirmed"
                  ? t("Confirm your email first: open the link in the email we sent you.")
                  : t("That email and password don’t match."),
          );
        }
        await recordSignIn();
        // On to where they were heading when they were asked to log in, if that is a page of this site.
        leave(safeNext(new URLSearchParams(window.location.search).get("next"), home));
      }}
    >
      <h1>{t("Welcome back")}</h1>
      <p className="oi-auth-note">{t("Log in to check and send today’s orders.")}</p>
      {confirmed && (
        <p className="oi-auth-ok" role="status">
          {t("Your email is confirmed. Log in to continue.")}
        </p>
      )}
      {failed && (
        <p className="oi-wrong" role="alert">
          {failed === "nocompany"
            ? t("This account isn’t part of a company yet. Ask whoever invited you, or book a demo.")
            : failed === "google"
              ? t("Google sign-in didn’t finish. Try again, or log in with your email.")
              : t("That link didn’t work. It may have been used already. Log in below.")}
        </p>
      )}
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
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={wrong}
      />
      <div className="oi-auth-right">
        <a className="oi-textlink" href={`${home}/forgot-password`}>
          {t("Forgot password?")}
        </a>
      </div>
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy}>
        {busy ? t("Logging in…") : t("Log in")}
      </button>
      <Google t={t} home={home} />
      <p className="oi-auth-alt">
        <span className="oi-sub">{t("New to Order Inbox?")}</span>{" "}
        {REAL ? (
          // Accounts are by invitation: someone new is shown the way to a demo, not to a sign-up form.
          <a className="oi-textlink" href={`${home === "/el/app" ? "/el" : "/"}#start`}>
            {t("Book a demo")}
          </a>
        ) : (
          <a className="oi-textlink" href={`${home}/signup`}>
            {t("Create an account")}
          </a>
        )}
      </p>
    </form>
  );
}

function Signup({ t, home }: P) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [wrong, setWrong] = useState<{ company?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  if (sent) return <Confirm t={t} home={home} email={email.trim()} back={() => setSent(false)} />;
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (wrongEmail(email)) return setError(t("Enter a valid email address"));
        const supabase = createSupabaseBrowser();
        if (!supabase) {
          setBusy(true);
          // A new account starts as a new workspace sees the app: the three first steps.
          return leave(`${home}?new=1`);
        }
        const bad = {
          company: company.trim() ? undefined : t("Enter your company’s name"),
          password: password.length >= 8 ? undefined : t("Use at least 8 characters"),
        };
        setError(email.trim() ? "" : t("Enter a valid email address"));
        setWrong(bad);
        if (!email.trim() || bad.company || bad.password) return;
        setBusy(true);
        const res = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            // The company is made when the email has been confirmed, with this person as its owner.
            // An account can only be made from an invite link: its secret comes along, from the address.
            data: {
              full_name: name.trim().slice(0, 80),
              company: company.trim().slice(0, 80),
              invite_token: new URLSearchParams(window.location.search).get("token") ?? "",
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`${home}?new=1`)}`,
          },
        });
        setBusy(false);
        if (res.error)
          return setError(
            !res.error.status
              ? t("We couldn’t reach the server. Check your connection and try again.")
              : res.error.status === 429
                ? t("Too many emails. Wait a minute and try again.")
                : res.error.status >= 500
                  ? t("This email hasn’t been invited yet. Book a demo and we’ll set you up.")
                  : t("We couldn’t create the account. Check the email address and try again."),
          );
        // With email confirmation off there is a session at once; otherwise the email has to be confirmed first.
        if (res.data.session) {
          await recordSignIn();
          return leave(`${home}?new=1`);
        }
        setSent(true);
      }}
    >
      <h1>{t("Create your account")}</h1>
      <p className="oi-auth-note">
        {REAL
          ? t("Accounts are by invitation. Use the email address your invite was sent to.")
          : t("Set up your order desk. It takes three short steps after this.")}
      </p>
      <Field
        label={t("Your name")}
        type="text"
        autoComplete="name"
        placeholder={t("First and last name")}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Field
        label={t("Company")}
        type="text"
        autoComplete="organization"
        placeholder={t("Your company’s name")}
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        error={wrong.company}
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
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={wrong.password}
      />
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy}>
        {busy ? t("Creating…") : t("Create account")}
      </button>
      <Google t={t} home={home} />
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
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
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
          onSubmit={async (e) => {
            e.preventDefault();
            if (wrongEmail(email) || (REAL && !email.trim()))
              return setError(t("Enter a valid email address"));
            setError("");
            if (!REAL) return setState("sent");
            setState("busy");
            try {
              const res = await fetch("/api/account/reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), lang: home === "/el/app" ? "el" : "en" }),
              });
              // The same message whether or not the account exists: the server does not say, and neither do we.
              if (res.ok) return setState("sent");
            } catch {
              // Said below.
            }
            setState("idle");
            setError(t("We couldn’t reach the server. Check your connection and try again."));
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
          <button type="submit" className="oi-btn is-ink is-big" disabled={state === "busy"}>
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

/**
 * Where the link in a "choose a new password" email leads. The link's proof is used only when the form is sent,
 * so a mail program that opens the link to check it uses nothing up. It signs the person in and sets the
 * password in one go. The proof stays in the address until then: a phone reloads a page whenever it likes
 * (coming back from a password app, say), and a page that had dropped its proof would call a good link dead.
 */
function NewPassword({ t, home }: P) {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [wrong, setWrong] = useState("");
  const [state, setState] = useState<"ask" | "busy" | "no">("ask");
  // The link's proof can be used once. Once it has signed the person in, a second try only sets the password.
  const signedIn = useRef(false);
  useEffect(() => {
    const got = new URLSearchParams(window.location.search).get("token") ?? "";
    setToken(got);
    if (REAL && !got) setState("no");
  }, []);
  if (state === "no")
    return (
      <>
        <h1>{t("Choose a new password")}</h1>
        <p className="oi-auth-notice" role="alert">
          {t("This link doesn’t work any more. It may have been used already, or be more than an hour old.")}
        </p>
        <p className="oi-auth-alt">
          <a className="oi-textlink" href={`${home}/forgot-password`}>
            {t("Ask for a new link")}
          </a>
        </p>
      </>
    );
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const supabase = createSupabaseBrowser();
        if (!supabase) return leave(home);
        if (password.length < 8) return setWrong(t("Use at least 8 characters"));
        setWrong("");
        setState("busy");
        if (!signedIn.current) {
          const opened = await supabase.auth.verifyOtp({ token_hash: token ?? "", type: "recovery" });
          if (opened.error) {
            if (opened.error.status) return setState("no");
            setState("ask");
            return setWrong(t("We couldn’t reach the server. Check your connection and try again."));
          }
          signedIn.current = true;
        }
        const set = await supabase.auth.updateUser({ password });
        if (set.error) {
          setState("ask");
          return setWrong(
            !set.error.status
              ? t("We couldn’t reach the server. Check your connection and try again.")
              : set.error.code === "same_password"
                ? t("Choose a password you haven’t used here before.")
                : t("That password can’t be used. Try a longer one."),
          );
        }
        leave(home);
      }}
    >
      <h1>{t("Choose a new password")}</h1>
      <p className="oi-auth-note">{t("You’ll be logged in as soon as it’s saved.")}</p>
      <Field
        label={t("New password")}
        type="password"
        autoComplete="new-password"
        placeholder={t("At least 8 characters")}
        value={password}
        error={wrong}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" className="oi-btn is-ink is-big" disabled={state === "busy" || token === null}>
        {t("Save and log in")}
      </button>
    </form>
  );
}

/**
 * Where the link in a "confirm this address" email leads. One button: pressing it links the address to the
 * account that asked. A button, not the link alone, so a mail program opening the link to check it links nothing.
 */
function Linked({ t, home }: P) {
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<"ask" | "busy" | "done" | "no">("ask");
  const [email, setEmail] = useState("");
  // Read after the page is on screen, so the server's page and the browser's first drawing are the same.
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);
  const confirm = async () => {
    setState("busy");
    try {
      const res = await fetch("/api/aliases/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const got = await res.json().catch(() => null);
      if (got?.ok) {
        setEmail(String(got.email ?? ""));
        return setState("done");
      }
    } catch {
      // Said below, the same as a link that no longer works.
    }
    setState("no");
  };
  if (state === "done")
    return (
      <div>
        <h1>{t("Address linked")}</h1>
        <p className="oi-auth-note">
          {fill(t("Orders you forward from {email} now come into Order Inbox."), { email })}
        </p>
        <a className="oi-btn is-ink is-big" href={home}>
          {t("Open Order Inbox")}
        </a>
      </div>
    );
  if (state === "no" || token === "")
    return (
      <div>
        <h1>{t("This link doesn’t work any more")}</h1>
        <p className="oi-auth-note">
          {t("It was used already, or it is more than a day old. Ask for a new one in your settings.")}
        </p>
        <a className="oi-btn is-big" href={home}>
          {t("Open Order Inbox")}
        </a>
      </div>
    );
  return (
    <div>
      <h1>{t("Confirm this address")}</h1>
      <p className="oi-auth-note">
        {t("Confirm that this email address is yours, so orders you forward from it come into Order Inbox.")}
      </p>
      <button
        type="button"
        className="oi-btn is-ink is-big"
        disabled={token === null || state === "busy"}
        onClick={confirm}
      >
        {t("Confirm this address")}
      </button>
    </div>
  );
}

/**
 * Where the link in an invite email leads, with accounts on. It shows who invited the person to which company,
 * and asks for a name and a password; the address is the one the invite was sent to. Holding the link is the
 * proof that the address is theirs.
 */
function Join({ t, home }: P) {
  const [token, setToken] = useState("");
  const [info, setInfo] = useState<
    { company: string; email: string; role: string; inviter: string } | "no" | null
  >(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [wrong, setWrong] = useState<{ name?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    const held = new URLSearchParams(window.location.search).get("token") ?? "";
    setToken(held);
    if (!held) return setInfo("no");
    fetch(`/api/team/invite?token=${encodeURIComponent(held)}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((got) => setInfo(got?.ok ? got : "no"))
      .catch(() => setInfo("no"));
  }, []);
  if (info === "no")
    return (
      <div>
        <h1>{t("This invite doesn’t work any more")}</h1>
        <p className="oi-auth-note">
          {t(
            "It was used already, or it is more than a week old. Ask the person who invited you for a new one.",
          )}
        </p>
        <a className="oi-btn is-big" href={`${home}/login`}>
          {t("Log in")}
        </a>
      </div>
    );
  if (sent && info) return <Confirm t={t} home={home} email={info.email} back={() => setSent(false)} />;
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const supabase = createSupabaseBrowser();
        if (!supabase || !info) return;
        const bad = {
          name: name.trim() ? undefined : t("Enter your name"),
          password: password.length >= 8 ? undefined : t("Use at least 8 characters"),
        };
        setWrong(bad);
        setError("");
        if (bad.name || bad.password) return;
        setBusy(true);
        const res = await supabase.auth.signUp({
          email: info.email,
          password,
          options: {
            data: { full_name: name.trim().slice(0, 80), invite_token: token },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(home)}`,
          },
        });
        // Someone who already has an account does not make a second one: they log in and are in the team.
        const known = res.data.user?.identities?.length === 0 || /already/i.test(res.error?.message ?? "");
        if (known) {
          setBusy(false);
          return setError(t("You already have an Order Inbox account. Log in and you’ll be in the team."));
        }
        if (res.error) {
          setBusy(false);
          return setError(
            !res.error.status
              ? t("We couldn’t reach the server. Check your connection and try again.")
              : res.error.status === 429
                ? t("Too many emails. Wait a minute and try again.")
                : t("We couldn’t create the account. Ask for a new invite and try again."),
          );
        }
        // With the link as proof there is a session at once; if the project still confirms by email, that comes first.
        if (res.data.session) {
          await recordSignIn();
          return leave(home);
        }
        setBusy(false);
        setSent(true);
      }}
    >
      <h1>{info ? fill(t("Join {company}"), { company: info.company }) : t("Join the team")}</h1>
      <p className="oi-auth-note">
        {info
          ? fill(
              info.role === "viewer"
                ? t("{name} invited you to the order desk as a viewer. Add your name and choose a password.")
                : t(
                    "{name} invited you to the order desk as an approver. Add your name and choose a password.",
                  ),
              { name: info.inviter || info.company },
            )
          : t("One moment…")}
      </p>
      <Field label={t("Email")} type="email" value={info?.email ?? ""} readOnly autoComplete="username" />
      <Field
        label={t("Your name")}
        type="text"
        autoComplete="name"
        placeholder={t("First and last name")}
        value={name}
        error={wrong.name}
        onChange={(e) => setName(e.target.value)}
      />
      <Field
        label={t("Password")}
        type="password"
        autoComplete="new-password"
        placeholder={t("At least 8 characters")}
        value={password}
        error={wrong.password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p className="oi-wrong" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="oi-btn is-ink is-big" disabled={busy || !info}>
        {busy ? t("Joining…") : t("Join the team")}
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
