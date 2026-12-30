// The clock for WhatsApp drafts. Vercel's scheduler calls this every minute, whether or not anything else has
// arrived, so a draft left alone is reminded after ten minutes and made into an order after thirty, on time.
// It has no public address: only the scheduler can run it.
import { handleSchedule } from "@vercel/schedules";
import { waConfig, waTick } from "@/lib/inbound/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const POST = handleSchedule(async () => {
  const config = waConfig();
  if (!config) return;
  const did = await waTick(config, true);
  if (did) console.log(`whatsapp clock: ${did} draft${did === 1 ? "" : "s"} looked after`);
});
