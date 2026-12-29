import type { Metadata } from "next";
import Landing from "@/components/Landing";

// The landing page in a second Greek wording (ChatGPT's), kept for comparison with /el. Nothing links here
// and search engines are told to leave it out.
export const metadata: Metadata = {
  title: "Order Inbox · Αυτόματη καταχώριση παραγγελιών για επιχειρήσεις χονδρικής τροφίμων",
  description:
    "Το Order Inbox μετατρέπει τις παραγγελίες από Viber, WhatsApp και email, συμπεριλαμβανομένων ηχητικών μηνυμάτων και φωτογραφιών, σε προσχέδια παραγγελιών πώλησης στο SoftOne. Η ομάδα σας εγκρίνει κάθε παραγγελία.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/el", languages: {} },
};

export default function Page() {
  return <Landing lang="el" v="gpt" />;
}
