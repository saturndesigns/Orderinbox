import Workspace from "@/components/app/Workspace";
import { keptRows, shownOrders } from "@/lib/orders/kept";
import { requireMember } from "@/lib/supabase/gate";
import { createSupabaseServer } from "@/lib/supabase/server";

// ?new=1 opens the app as a new workspace sees it: no orders yet, and the three first steps.
export default async function Page({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: fresh } = await searchParams;
  const me = await requireMember("/el/app");
  // The company's orders come with the page, so the screen has them the moment it is live and does not have to
  // ask for them first. If they cannot be read here, the screen asks as it always has.
  const supabase = me?.supplierId ? await createSupabaseServer() : null;
  const rows = supabase && me?.supplierId ? await keptRows(supabase, me.supplierId) : null;
  return <Workspace lang="el" fresh={fresh === "1"} me={me} first={rows ? shownOrders(rows) : null} />;
}
