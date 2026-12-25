"use client";

// The team: who works the order desk, what each may do, and where each forwards from.
// The shape is Hellocard's team board: a search and "Invite person" on top, an invite form that opens in place,
// people who have joined first and invites after them, and one sheet per person with what can be done.
import { useState } from "react";
import { INVITE_LINK, NOW, type Member, type Role } from "@/lib/app/data";
import { EMAIL, copyText, fill, when } from "@/lib/app/logic";
import type { T } from "@/lib/i18n";
import { Empty, ListSearch, PageHead, ViewLink, useApp } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { useLast, useModal } from "@/components/app/OrderDrawer";
import { SourceTile } from "@/components/app/parts";

const rank = (m: Member) => (m.invitedUntil ? 1 : 0);
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toLocaleUpperCase())
    .join("") || "?";

export const roleName = (role: Role, t: T) =>
  ({ owner: t("Owner"), admin: t("Admin"), approver: t("Approver"), viewer: t("Viewer") })[role];
const roleNote = (role: Role, t: T) =>
  ({
    owner: t("Runs the team and the SoftOne connection."),
    admin: t("Sends orders, and also invites and removes people and manages SoftOne."),
    approver: t("Checks, corrects and sends orders to SoftOne."),
    viewer: t("Sees orders and customers. Cannot change or send."),
  })[role];
const GIVEN: Role[] = ["approver", "viewer", "admin"];
/** What a real invite may give for now: only the owner adds and removes people. */
const GIVEN_REAL: Role[] = ["approver", "viewer"];

export function Team() {
  const { lang, t, team, setTeam, say, query, setQuery, company, teamDo } = useApp();
  // With accounts on, only an owner or admin invites, changes roles and removes; everyone sees the list.
  const canManage = teamDo ? teamDo.canManage : true;
  // The real team takes a moment to arrive: until it has, the list shows placeholders, never "nothing matches".
  const state = teamDo ? teamDo.state : "ready";
  const [inviting, setInviting] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const nameOf = (m: Member) => m.name?.[lang] ?? m.email;
  const until = (m: Member) => {
    const w = when(`${m.invitedUntil}T00:00`, lang);
    return `${w.day} ${w.month}`;
  };

  const q = query.trim().toLocaleLowerCase(lang);
  // People who have joined first, then invites still out; by name within each.
  const shown = team
    .filter((m) => !q || `${nameOf(m)} ${m.email}`.toLocaleLowerCase(lang).includes(q))
    .sort((a, b) => rank(a) - rank(b) || nameOf(a).localeCompare(nameOf(b), lang));
  const open = team.find((m) => m.id === openId) ?? null;
  const change = (id: string, to: Partial<Member>) =>
    setTeam((now) => now.map((m) => (m.id === id ? { ...m, ...to } : m)));

  return (
    <>
      <PageHead title={t("Team")} note={t("Who works the order desk, and where each person forwards from.")}>
        {canManage && (
          <button
            type="button"
            className="oi-btn is-ink"
            aria-expanded={inviting}
            onClick={() => setInviting((v) => !v)}
          >
            <Icon name="plus" />
            {t("Invite person")}
          </button>
        )}
      </PageHead>

      {inviting && (
        <section className="oi-card oi-panel oi-invite" aria-labelledby="oi-invite-title">
          <div className="oi-panel-head">
            <div>
              <h2 id="oi-invite-title">{t("Invite a person")}</h2>
              <span className="oi-sub">
                {t("We’ll email them a link to join. They add their own name when they accept.")}
              </span>
            </div>
            <button
              type="button"
              className="oi-iconbtn is-28"
              aria-label={t("Close")}
              onClick={() => setInviting(false)}
            >
              <Icon name="close" />
            </button>
          </div>
          <InviteForm />
        </section>
      )}

      <section className="oi-card oi-queue" aria-label={t("Team")}>
        <div className="oi-queue-head">
          <div>
            <h2>{company}</h2>
            {state === "ready" && (
              <span className="oi-sub oi-num">
                {fill(t(team.length === 1 ? "{n} person" : "{n} people"), { n: team.length })}
              </span>
            )}
          </div>
          <div className="oi-queue-tools">
            <ListSearch label={t("Search by name or email")} />
          </div>
        </div>
        {state === "loading" ? (
          <ul className="oi-people is-loading" aria-busy="true" aria-label={t("Loading your team")}>
            {[0, 1].map((n) => (
              <li key={n} className="oi-person" aria-hidden="true">
                <i className="oi-initial is-32" />
                <span className="oi-person-who">
                  <b />
                  <span />
                </span>
              </li>
            ))}
          </ul>
        ) : state === "failed" ? (
          <Empty title={t("Couldn’t load your team")} note={t("Check your connection and try again.")}>
            <button type="button" className="oi-btn" onClick={() => teamDo?.reload()}>
              {t("Try again")}
            </button>
          </Empty>
        ) : shown.length === 0 ? (
          <Empty title={t("Nothing matches")} note={t("Try other words or clear the search.")}>
            <button type="button" className="oi-btn" onClick={() => setQuery("")}>
              {t("Clear")}
            </button>
          </Empty>
        ) : (
          <ul className="oi-people">
            {shown.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="oi-person"
                  aria-haspopup="dialog"
                  onClick={() => setOpenId(m.id)}
                >
                  <i className="oi-initial is-32" aria-hidden="true">
                    {m.invitedUntil ? <Icon name="mail" size={15} /> : initialsOf(nameOf(m))}
                  </i>
                  <span className="oi-person-who">
                    <b className="oi-clip">
                      {nameOf(m)}
                      {m.you && <span className="oi-sub"> ({t("you")})</span>}
                    </b>
                    <span className="oi-sub oi-clip">
                      {m.invitedUntil ? fill(t("Invited · until {date}"), { date: until(m) }) : m.email}
                    </span>
                  </span>
                  {!m.invitedUntil && (
                    <span className="oi-person-from" aria-label={t("Forwards from")}>
                      {m.viber && <SourceTile source="viber" />}
                      {m.whatsapp && <SourceTile source="whatsapp" />}
                      <SourceTile source="email" />
                    </span>
                  )}
                  <span className={m.role === "owner" ? "oi-badge is-brand" : "oi-badge is-idle"}>
                    {roleName(m.role, t)}
                  </span>
                  <Icon name="right" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="oi-split">
        <section className="oi-card oi-panel">
          <h2>{t("What each role can do")}</h2>
          <ul className="oi-roles">
            {(["owner", "admin", "approver", "viewer"] as Role[]).map((r) => (
              <li key={r}>
                <b>{roleName(r, t)}</b>
                <span className="oi-sub">{roleNote(r, t)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="oi-card oi-panel">
          <h2>{t("How a forwarded order finds its person")}</h2>
          <p>
            {t(
              "An order lands under the name of whoever forwarded it. Order Inbox tells people apart by the Viber or WhatsApp account they linked, or by the email address they sent it from.",
            )}
          </p>
          <p>
            <ViewLink to="chat" className="oi-btn is-small">
              {t("Link Viber or WhatsApp")}
            </ViewLink>
          </p>
        </section>
      </div>

      <PersonSheet
        member={open}
        nameOf={nameOf}
        until={until}
        onClose={() => setOpenId(null)}
        canManage={canManage}
        onRole={async (m, role) => {
          if (teamDo && !(await teamDo.setRole(m, role))) return say(t("That didn’t go through. Try again."));
          if (!teamDo) change(m.id, { role });
          say(fill(t("Role changed to {role}"), { role: roleName(role, t) }));
        }}
        onRemove={async (m) => {
          if (teamDo && !(await teamDo.remove(m))) return say(t("That didn’t go through. Try again."));
          if (!teamDo) setTeam((now) => now.filter((x) => x.id !== m.id));
          setOpenId(null);
          say(fill(t("{name} has been removed"), { name: nameOf(m) }));
        }}
      />
    </>
  );
}

/** Invite one person by email, with a role. Only their email and role: they add the rest when they accept. */
function InviteForm() {
  const { lang, t, team, setTeam, say, teamDo } = useApp();
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("approver");
  const [error, setError] = useState("");
  const [made, setMade] = useState<{ email: string; role: Role } | null>(null);
  const [copied, setCopied] = useState(false);
  const join = `${lang === "el" ? "/el/app" : "/app"}/invite`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const to = email.trim();
    if (!EMAIL.test(to)) {
      setError(to ? t("Check the email address.") : t("Add their email so we can send their invite."));
      return;
    }
    if (team.some((m) => m.email.toLowerCase() === to.toLowerCase())) {
      setError(t("That person is already in the team."));
      return;
    }
    setError("");
    if (teamDo) {
      // A real invite: the server emails the link, and the list is read again with the invite on it.
      setBusy(true);
      const result = await teamDo.invite(to, role);
      setBusy(false);
      if (result !== "sent")
        return setError(
          result === "member"
            ? t("That person is already in the team.")
            : result === "wait"
              ? t("An invite went to that address a moment ago. Try again in a minute.")
              : t("The invite couldn’t be sent. Try again."),
        );
      setMade({ email: to, role });
      setEmail("");
      setRole("approver");
      return;
    }
    // The link works for a week from the day the sample describes.
    const last = new Date(`${NOW.slice(0, 10)}T12:00:00Z`);
    last.setUTCDate(last.getUTCDate() + 7);
    setTeam((now) => [
      ...now,
      {
        id: `m${Date.now()}`,
        name: null,
        email: to,
        role,
        viber: false,
        whatsapp: false,
        invitedUntil: last.toISOString().slice(0, 10),
      },
    ]);
    setMade({ email: to, role });
    setEmail("");
    setRole("approver");
  };

  return (
    <form noValidate onSubmit={submit} className="oi-invite-form">
      {made && (
        <div className="oi-made" role="status">
          <b>
            {fill(teamDo ? t("Invite sent to {email}") : t("Invite ready for {email}"), {
              email: made.email,
            })}{" "}
            · {roleName(made.role, t)}
          </b>
          {teamDo ? (
            <span className="oi-sub">{t("They get an email with a link to join. It works for 7 days.")}</span>
          ) : (
            <>
              <span className="oi-sub">
                {t(
                  "This is a sample, so no email is sent. This is the link they would get; it works for 7 days.",
                )}
              </span>
              <span className="oi-address">
                <span className="oi-mono oi-clip">{INVITE_LINK}</span>
                <button
                  type="button"
                  className="oi-btn is-small"
                  onClick={async () => {
                    if (!(await copyText(INVITE_LINK))) return say(t("Select the link to copy it"));
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                    say(t("Link copied"));
                  }}
                >
                  <Icon name={copied ? "check" : "copy"} size={14} />
                  {copied ? t("Copied") : t("Copy")}
                </button>
                <a className="oi-btn is-small" href={join}>
                  {t("See what they see")}
                </a>
              </span>
            </>
          )}
        </div>
      )}
      <label>
        <span className="oi-label">{t("Their email")}</span>
        <span className={error ? "oi-field is-wrong" : "oi-field"}>
          <input
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={200}
            autoComplete="off"
            autoCapitalize="none"
            placeholder="name@company.com"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "oi-invite-wrong" : undefined}
          />
        </span>
      </label>
      {error && (
        <span id="oi-invite-wrong" className="oi-wrong" role="alert">
          {error}
        </span>
      )}
      <span className="oi-label" id="oi-invite-role">
        {t("Role")}
      </span>
      <div className="oi-options" role="radiogroup" aria-labelledby="oi-invite-role">
        {(teamDo ? GIVEN_REAL : GIVEN).map((r) => (
          <label key={r} className="oi-option">
            <span>
              <b>{roleName(r, t)}</b>
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
            </span>
            <span className="oi-sub">{roleNote(r, t)}</span>
          </label>
        ))}
      </div>
      <div>
        <button type="submit" className="oi-btn is-ink is-phone-wide" disabled={busy}>
          {made ? t("Invite another person") : t("Send invite")}
        </button>
      </div>
    </form>
  );
}

/** One sheet per person: who they are, where they forward from, their role, and what can be done. */
function PersonSheet({
  member,
  nameOf,
  until,
  onClose,
  onRole,
  onRemove,
  canManage,
}: {
  canManage: boolean;
  member: Member | null;
  nameOf: (m: Member) => string;
  until: (m: Member) => string;
  onClose: () => void;
  onRole: (m: Member, role: Role) => void;
  onRemove: (m: Member) => void;
}) {
  const { lang, t, say, teamDo } = useApp();
  // "Remove" asks once more before it happens.
  const [asking, setAsking] = useState(false);
  const close = () => {
    setAsking(false);
    onClose();
  };
  const modal = useModal(member !== null, close);
  const m = useLast(member);
  if (!m) return <dialog className="oi-dialog is-narrow" {...modal} />;
  const invited = Boolean(m.invitedUntil);
  const first = nameOf(m).split(" ")[0];
  const fixed = m.role === "owner" || m.you || !canManage;
  const join = `${lang === "el" ? "/el/app" : "/app"}/invite`;
  return (
    <dialog className="oi-dialog is-narrow" aria-labelledby="oi-person-title" {...modal}>
      <header className="oi-sheet-head">
        <i className="oi-initial is-32" aria-hidden="true">
          {invited ? <Icon name="mail" size={15} /> : initialsOf(nameOf(m))}
        </i>
        <div>
          <h2 id="oi-person-title" className="oi-clip">
            {asking
              ? invited
                ? t("Remove this invite?")
                : fill(t("Remove {name}?"), { name: first })
              : nameOf(m)}
          </h2>
          <span className="oi-sub oi-clip">
            {invited ? fill(t("Invited · until {date}"), { date: until(m) }) : m.email}
          </span>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={close}>
          <Icon name="close" />
        </button>
      </header>
      {asking ? (
        <div className="oi-sheet-body">
          <p className="oi-sub">
            {invited
              ? t("They won’t be able to join with their link.")
              : t("They lose access to Order Inbox. Orders they sent stay as they are.")}
          </p>
          <div className="oi-acts">
            <button
              type="button"
              className="oi-btn is-danger"
              onClick={() => (setAsking(false), onRemove(m))}
            >
              {t("Remove")}
            </button>
            <button type="button" className="oi-btn" onClick={() => setAsking(false)}>
              {t("Keep")}
            </button>
          </div>
        </div>
      ) : (
        <div className="oi-sheet-body">
          <span className="oi-label" id="oi-person-role">
            {t("Role")}
          </span>
          {fixed ? (
            <p className="oi-sub">
              <b>{roleName(m.role, t)}</b> · {roleNote(m.role, t)}
            </p>
          ) : (
            <div className="oi-options" role="radiogroup" aria-labelledby="oi-person-role">
              {(teamDo ? GIVEN_REAL : GIVEN).map((r) => (
                <label key={r} className="oi-option">
                  <span>
                    <b>{roleName(r, t)}</b>
                    <input
                      type="radio"
                      name="person-role"
                      value={r}
                      checked={m.role === r}
                      onChange={() => onRole(m, r)}
                    />
                  </span>
                  <span className="oi-sub">{roleNote(r, t)}</span>
                </label>
              ))}
            </div>
          )}

          {!invited && (
            <>
              <span className="oi-label">{t("Forwards from")}</span>
              <dl className="oi-facts">
                <div>
                  <dt>Viber</dt>
                  <dd>{m.viber ? t("Linked") : t("Not linked")}</dd>
                </div>
                <div>
                  <dt>WhatsApp</dt>
                  <dd>{m.whatsapp ? t("Linked") : t("Not linked")}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd className="oi-clip">{m.email}</dd>
                </div>
                {/* Addresses the person added and confirmed themselves, in their own settings. */}
                {(m.addresses ?? []).map((a) => (
                  <div key={a}>
                    <dt>{t("Also from")}</dt>
                    <dd className="oi-clip">{a}</dd>
                  </div>
                ))}
              </dl>
              <span className="oi-sub">{t("Orders this person forwards land under their name.")}</span>
            </>
          )}

          <div className="oi-acts">
            {invited && (
              <>
                <button
                  type="button"
                  className="oi-btn is-ink"
                  onClick={async () => {
                    if (!teamDo) return say(fill(t("Invite sent again to {email}"), { email: m.email }));
                    const result = await teamDo.invite(m.email, m.role);
                    say(
                      result === "sent"
                        ? fill(t("Invite sent again to {email}"), { email: m.email })
                        : result === "wait"
                          ? t("An invite went to that address a moment ago. Try again in a minute.")
                          : t("The invite couldn’t be sent. Try again."),
                    );
                  }}
                >
                  {t("Resend invite")}
                </button>
                {/* A real invite's link is in the email and nowhere else, so there is none to copy here. */}
                {!teamDo && (
                  <>
                    <button
                      type="button"
                      className="oi-btn"
                      onClick={async () =>
                        say(
                          (await copyText(INVITE_LINK)) ? t("Link copied") : t("Select the link to copy it"),
                        )
                      }
                    >
                      <Icon name="copy" size={14} />
                      {t("Copy invite link")}
                    </button>
                    <a className="oi-btn" href={join}>
                      {t("See what they see")}
                    </a>
                  </>
                )}
              </>
            )}
            {!fixed && (
              <button type="button" className="oi-btn is-quiet is-danger" onClick={() => setAsking(true)}>
                <Icon name="trash" size={14} />
                {invited ? t("Remove invite") : t("Remove from team")}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
