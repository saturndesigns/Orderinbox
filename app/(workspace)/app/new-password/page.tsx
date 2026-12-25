import Auth from "@/components/app/Auth";

// The address of this page carries a one-time proof: it is never passed on to another site as where a visitor came from.
export const metadata = { referrer: "no-referrer" as const };

export default function Page() {
  return <Auth lang="en" screen="newpass" />;
}
