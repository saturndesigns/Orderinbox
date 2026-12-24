import Workspace from "@/components/app/Workspace";
import { requireMember } from "@/lib/supabase/gate";

// ?new=1 opens the app as a new workspace sees it: no orders yet, and the three first steps.
export default async function Page({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: fresh } = await searchParams;
  const me = await requireMember("/el/app");
  return <Workspace lang="el" fresh={fresh === "1"} me={me} />;
}
