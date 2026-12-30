// An order that arrived by email, as the server hands it to the app: who sent it, what it says, and the names of
// any files that came with it. Nothing else of the email leaves the server.
import type { SheetProblem } from "@/lib/inbound/sheet";

export type InboundEmail = {
  id: string;
  /** The sender as written: "Maria <maria@akti.example>". */
  from: string;
  subject: string;
  /** The message as plain text. */
  text: string;
  /** When it arrived, as an ISO date and time. */
  at: string;
  /** The team member whose address or linked phone it came from, by name. Absent when it is nobody's. */
  by?: string;
  files: InboundFile[];
  /** The items the message asks for, as a language model read them. Absent when the app's own rules are to read it. */
  read?: {
    lines: ReadLine[];
    /** Who the order is from and when it is wanted, where the model was asked: an email with a photo, PDF or voice note. */
    heading?: { customer: string | null; day: string | null; time: string | null };
  };
};

/** One item as the model read it: how much, in which unit if one was given, the customer's words for the product, and where in the message it was said. */
export type ReadLine = {
  qty: number;
  unit: "kg" | "cs" | "pcs" | null;
  words: string;
  said: string;
  /** The model's choice from the product list, most likely first; empty when it found nothing that fits.
   *  Absent when it was not asked to choose, and the words are then matched by the app's own search. */
  picks?: string[];
  /** Set when the model is certain the first pick is the product meant. */
  sure?: boolean;
  /** The file the item was read from: a photo, a PDF, or a voice note. Absent for an item the message asks for. */
  file?: string;
};

/**
 * A file that came with an email. A spreadsheet is read on the server and its rows come along. A photo or a PDF
 * is looked at by the language model, and a voice note is turned into words; the file itself never leaves the server.
 */
export type InboundFile = {
  id: string;
  name: string;
  type: string;
  /** How big it is, in bytes. */
  size?: number;
  /** The rows of the first sheet, each a list of cells as text. */
  rows?: string[][];
  /** Why it was not read. */
  problem?: SheetProblem;
  /** What a file that is not a spreadsheet is. */
  kind?: "image" | "pdf" | "audio";
  /** Set once the model has looked at a photo or PDF. */
  seen?: boolean;
  /** What a voice note says, written down. */
  heard?: string;
};

/** An email from an address the supplier has not allowed: named, but not opened or read, until a person decides. */
export type HeldEmail = { id: string; from: string; subject: string; at: string };

export type InboundAnswer = {
  /** False until the server has been given a key to read the mailbox with. */
  on: boolean;
  emails: InboundEmail[];
  /** With accounts on: emails waiting for a person to allow their sender or set them aside. */
  held?: HeldEmail[];
};
