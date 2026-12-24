// An order that arrived by email, as the server hands it to the app: who sent it, what it says, and the names of
// any files that came with it. Nothing else of the email leaves the server.
export type InboundEmail = {
  id: string;
  /** The sender as written: "Maria <maria@akti.example>". */
  from: string;
  subject: string;
  /** The message as plain text. */
  text: string;
  /** When it arrived, as an ISO date and time. */
  at: string;
  files: { name: string; type: string }[];
};

export type InboundAnswer = {
  /** False until the server has been given a key to read the mailbox with. */
  on: boolean;
  emails: InboundEmail[];
};
