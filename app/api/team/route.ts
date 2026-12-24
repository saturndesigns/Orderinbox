// A supplier's team: who is in it, what each may do, the addresses each forwards from, and the invites that are
// out. Owners and admins invite, change a role and remove; everyone in the team can see the list. The database
// decides who may do what; this only passes the asking on and sends the invite email.
import { createHash, randomBytes } from "node:crypto";
import { sendInvite } from "@/lib/mail";
import { answer, mine, sent } from "@/lib/supabase/api";

export const dynamic = "force-dynamic";

const EMAIL = /^[^@\s<>]{1,64}@[^@\s<>]{3,190}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** The roles an invite may give. "admin" stays out until inviting is to be shared. */
const GIVEN = ["approver", "viewer"];

export async function GET() {
  const who = await mine();
  if ("off" in who) return answer({ on: false });
  if ("out" in who) return answer({ on: false }, 401);
  const [members, linked, invites] = await Promise.all([
    who.supabase.from("members").select("user_id, name, email, role").eq("supplier_id", who.supplier),
    who.supabase
      .from("senders")
      .select("email, user_id")
      .eq("supplier_id", who.supplier)
      .not("confirmed_at", "is", null),
    // Row security shows invites to owners and admins only; anyone else gets none.
    who.supabase.from("invites").select("email, role, expires_at").eq("supplier_id", who.supplier),
  ]);
  if (members.error) return answer({ on: true }, 502);
  const mineRole = (members.data ?? []).find((m) => m.user_id === who.user)?.role ?? "viewer";
  return answer({
    on: true,
    you: who.user,
    canManage: mineRole === "owner" || mineRole === "admin",
    members: (members.data ?? []).map((m) => ({
      id: String(m.user_id),
      name: m.name ? String(m.name) : null,
      email: String(m.email),
      role: String(m.role),
      addresses: (linked.data ?? []).filter((a) => a.user_id === m.user_id).map((a) => String(a.email)),
    })),
    invites: (invites.data ?? [])
      .filter((i) => new Date(String(i.expires_at)).getTime() > Date.now())
      .map((i) => ({
        email: String(i.email),
        role: String(i.role),
        until: String(i.expires_at).slice(0, 10),
      })),
  });
}

/** Invites someone, or sends their invite again: a new link each time, emailed to them. */
export async function POST(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = typeof body?.role === "string" ? body.role : "";
  if (!body || !EMAIL.test(email) || !GIVEN.includes(role)) return answer({ result: "bad" }, 400);
  const el = body.lang === "el";
  const token = randomBytes(32).toString("base64url");
  const { data, error } = await who.supabase.rpc("invite_person", {
    p_supplier: who.supplier,
    p_email: email,
    p_role: role,
    p_token_hash: createHash("sha256").update(token).digest("hex"),
  });
  if (error) return answer({ result: "fail" }, error.code === "42501" ? 403 : 502);
  if (data !== "sent") return answer({ result: String(data) });
  const { data: me } = await who.supabase
    .from("members")
    .select("name")
    .eq("supplier_id", who.supplier)
    .eq("user_id", who.user)
    .maybeSingle();
  const link = `${new URL(request.url).origin}${el ? "/el/app" : "/app"}/invite?token=${token}`;
  if (await sendInvite(email, link, who.company, me?.name ? String(me.name) : "", el ? "el" : "en"))
    return answer({ result: "sent" });
  // The email did not go: no invite is left out with a link nobody received.
  await who.supabase.from("invites").delete().eq("supplier_id", who.supplier).eq("email", email);
  return answer({ result: "fail" }, 502);
}

/** Changes a person's role. */
export async function PATCH(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  const member = typeof body?.member === "string" ? body.member : "";
  const role = typeof body?.role === "string" ? body.role : "";
  if (!UUID.test(member) || !GIVEN.includes(role) || member === who.user) return answer(null, 400);
  const { data, error } = await who.supabase
    .from("members")
    .update({ role })
    .eq("supplier_id", who.supplier)
    .eq("user_id", member)
    .select("user_id");
  if (error) return answer(null, error.code === "42501" ? 403 : 502);
  // Nothing changed: the person is the owner, or the one asking may not change roles.
  return (data ?? []).length > 0 ? answer({ ok: true }) : answer(null, 403);
}

/** Removes a person from the team (`member`), or withdraws an invite (`invite`). */
export async function DELETE(request: Request) {
  const who = await mine();
  if ("off" in who) return answer(null, 404);
  if ("out" in who) return answer(null, 401);
  const body = await sent(request);
  if (typeof body?.member === "string" && UUID.test(body.member) && body.member !== who.user) {
    const { data, error } = await who.supabase
      .from("members")
      .delete()
      .eq("supplier_id", who.supplier)
      .eq("user_id", body.member)
      .select("user_id");
    if (error) return answer(null, error.code === "42501" ? 403 : 502);
    return (data ?? []).length > 0 ? answer({ ok: true }) : answer(null, 403);
  }
  const invite = typeof body?.invite === "string" ? body.invite.trim().toLowerCase() : "";
  if (!EMAIL.test(invite)) return answer(null, 400);
  const { data, error } = await who.supabase
    .from("invites")
    .delete()
    .eq("supplier_id", who.supplier)
    .eq("email", invite)
    .select("email");
  if (error) return answer(null, error.code === "42501" ? 403 : 502);
  return (data ?? []).length > 0 ? answer({ ok: true }) : answer(null, 403);
}
