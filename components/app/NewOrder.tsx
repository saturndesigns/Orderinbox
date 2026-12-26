"use client";

// An order typed in by hand: for one taken at the desk, on a call or from a note. It joins the queue like any
// other, already matched, because the person picked each product themselves.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  PRODUCTS,
  UNITS,
  UPLOAD_SAMPLE,
  product,
  type Customer,
  type Line,
  type Order,
  type UnitId,
} from "@/lib/app/data";
import { now as deskNow, todayIs } from "@/lib/app/clock";
import {
  askedFor,
  linesFromRead,
  parseQty,
  qtyText,
  readHeading,
  readTyped,
  sheetOrder,
  when,
} from "@/lib/app/logic";
import type { ReadLine } from "@/lib/inbound/email";
import type { Lang, T } from "@/lib/i18n";
import { useApp } from "@/components/app/app";
import Icon from "@/components/app/Icon";
import { useModal } from "@/components/app/OrderDrawer";
import Picker from "@/components/app/Picker";

type Row = { key: number; productId: string; qty: string; unit: UnitId };
const blank = (key: number): Row => ({ key, productId: "", qty: "1", unit: "pcs" });

/** The next three delivery days after today. */
const days = () =>
  [1, 2, 3].map((n) => {
    const d = new Date(`${todayIs()}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  });

export default function NewOrder({
  open,
  lang,
  t,
  customers,
  nextId,
  onAdd,
  onClose,
}: {
  open: boolean;
  lang: Lang;
  t: T;
  /** The customers an order can be for. */
  customers: Customer[];
  /** The number the new order takes, such as "ORD-2315". */
  nextId: string;
  onAdd: (order: Order) => void | Promise<void>;
  onClose: () => void;
}) {
  // What the form holds is lost when the sheet closes, so leaving one with something in it is asked about
  // first. The form says whether it holds anything, and shows the question.
  const ask = useRef<() => boolean>(() => false);
  const modal = useModal(open, onClose, () => open && ask.current());
  return (
    <dialog className="oi-dialog is-new" aria-labelledby="oi-new-title" {...modal}>
      {/* The key starts the form afresh each time it opens. */}
      {open && (
        <Form
          key={nextId}
          lang={lang}
          t={t}
          all={customers}
          nextId={nextId}
          onAdd={onAdd}
          onClose={onClose}
          ask={ask}
        />
      )}
    </dialog>
  );
}

/**
 * A photo as it is sent to be read: no bigger than it needs to be for handwriting, and upright. A phone's
 * photo is several megabytes, more than one request may carry. Anything that is not a picture goes as it is.
 */
async function smaller(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const by = Math.min(1, 1600 / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(picture.width * by));
    canvas.height = Math.max(1, Math.round(picture.height * by));
    canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    const made = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    return made ?? file;
  } catch {
    // A picture the browser cannot open goes as it is; the server may still manage it.
    return file;
  }
}

type Speaking = "idle" | "listening" | "working";
/** The model's reading of one wording of the Write it out box. Nulls are what it did not say. */
/** A file that has been read: its lines, who it is from and when where it says, and what the order keeps of it. */
type FileRead = {
  file: File;
  lines: Line[];
  says: { customer: string | null; day: string | null; time: string | null };
  more: Partial<Order>;
};
/** What reading a file came to: an order's worth, a reason it gave none, or a voice note's words with no lines in them. */
type FileGot = { read: FileRead } | { wrong: string } | { words: string };
type Seen = {
  text: string;
  lines: ReadLine[] | null;
  customer: string | null;
  day: string | null;
  time: string | null;
};
/** How many bars the level meter keeps: enough to fill the widest box, the newest on the right. */
const BARS = 72;

/**
 * Speaks an order into the "Write it out" box. The foot of the box turns into the recorder in place: a cross to
 * throw the recording away, bars that move with the microphone so you can see it hears you, the time, and a
 * tick where the microphone button was. It records for up to a minute, sends the sound to be written down, and
 * adds the words to whatever is already in the box, where the person reads them over before anything is added.
 * Shown only where the browser can record.
 */
function Voice({
  t,
  onWords,
  onState,
}: {
  t: T;
  onWords: (said: string) => void;
  onState: (now: Speaking) => void;
}) {
  const [can, setCan] = useState(false);
  const [state, setState] = useState<Speaking>("idle");
  const [secs, setSecs] = useState(0);
  const [problem, setProblem] = useState("");
  // The level cannot be read (no audio engine, or it will not start): the bars move by themselves instead.
  const [blind, setBlind] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const parts = useRef<Blob[]>([]);
  const tick = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const gone = useRef(false);
  const dropped = useRef(false);
  const wave = useRef<HTMLSpanElement | null>(null);
  const engine = useRef<AudioContext | null>(null);
  const frame = useRef(0);

  const release = () => {
    clearInterval(tick.current);
    cancelAnimationFrame(frame.current);
    void engine.current?.close().catch(() => {});
    engine.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  };
  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
    release();
  };
  const cancel = () => {
    dropped.current = true;
    stop();
    setState("idle");
  };
  useEffect(() => {
    setCan(typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
    gone.current = false;
    return () => {
      // Closing the sheet mid-sentence lets go of the microphone and sends nothing.
      gone.current = true;
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A minute is plenty for an order, and keeps the recording small.
  useEffect(() => {
    if (state === "listening" && secs >= 60) stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secs, state]);
  useEffect(() => {
    onState(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  /** Moves the bars with the microphone: the loudest moment of each fourteenth of a second becomes one bar. */
  const watch = (ctx: AudioContext, sound: MediaStream) => {
    const ear = ctx.createAnalyser();
    ear.fftSize = 512;
    ctx.createMediaStreamSource(sound).connect(ear);
    const heard = new Uint8Array(ear.fftSize);
    const levels = new Array<number>(BARS).fill(0);
    const began = performance.now();
    let last = began;
    let peak = 0;
    const look = (now: number) => {
      frame.current = requestAnimationFrame(look);
      if (ctx.state !== "running") {
        if (now - began > 700) setBlind(true);
        return;
      }
      ear.getByteTimeDomainData(heard);
      let sum = 0;
      for (const v of heard) sum += ((v - 128) / 128) ** 2;
      peak = Math.max(peak, Math.sqrt(sum / heard.length));
      if (now - last < 70) return;
      last = now;
      levels.shift();
      levels.push(Math.min(1, Math.sqrt(peak) * 2.2));
      peak = 0;
      const bars = wave.current?.children;
      if (!bars) return;
      for (let i = 0; i < bars.length; i++)
        (bars[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.12, levels[i]).toFixed(2)})`;
    };
    frame.current = requestAnimationFrame(look);
  };

  const send = async (type: string) => {
    if (gone.current || dropped.current) return;
    setState("working");
    const failed = t("That couldn’t be written down. Try again, or type it.");
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": type.split(";")[0] },
        body: new Blob(parts.current, { type }),
      });
      const got = res.ok ? await res.json() : null;
      if (gone.current) return;
      if (typeof got?.text === "string" && got.text.trim()) onWords(got.text.trim());
      else setProblem(got?.text === "" ? t("Nothing was heard. Try again, a little closer.") : failed);
    } catch {
      if (!gone.current) setProblem(failed);
    }
    if (!gone.current) setState("idle");
  };
  const start = async () => {
    setProblem("");
    setBlind(false);
    dropped.current = false;
    // Made inside the press itself: a phone will not start an audio engine made later.
    let ctx: AudioContext | null = null;
    try {
      const Engine =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      ctx = Engine && !matchMedia("(prefers-reduced-motion: reduce)").matches ? new Engine() : null;
    } catch {
      ctx = null;
    }
    try {
      const sound = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (gone.current) {
        void ctx?.close().catch(() => {});
        return sound.getTracks().forEach((track) => track.stop());
      }
      stream.current = sound;
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find((kind) =>
        MediaRecorder.isTypeSupported(kind),
      );
      const now = new MediaRecorder(sound, {
        ...(type ? { mimeType: type } : {}),
        audioBitsPerSecond: 32_000,
      });
      parts.current = [];
      now.ondataavailable = (e) => {
        if (e.data.size > 0) parts.current.push(e.data);
      };
      now.onstop = () => void send(now.mimeType || type || "audio/webm");
      now.start();
      recorder.current = now;
      setSecs(0);
      setState("listening");
      tick.current = setInterval(() => setSecs((n) => n + 1), 1000);
      if (ctx) {
        engine.current = ctx;
        void ctx.resume().catch(() => {});
        try {
          watch(ctx, sound);
        } catch {
          setBlind(true);
        }
      } else setBlind(true);
    } catch {
      void ctx?.close().catch(() => {});
      release();
      setProblem(t("Allow the microphone to speak an order."));
    }
  };

  if (!can) return null;
  return (
    // The box is a label for its words: a press on the recorder must not put the cursor (and the keyboard) there.
    <span className="oi-voice" onClick={(e) => e.preventDefault()}>
      {state === "idle" && (
        <>
          {problem && (
            <span className="oi-wrong" role="alert">
              {problem}
            </span>
          )}
          <button
            type="button"
            className="oi-voice-btn"
            aria-label={t("Speak it")}
            title={t("Speak it")}
            onClick={() => void start()}
          >
            <Icon name="mic" size={18} />
          </button>
        </>
      )}
      {state === "listening" && (
        <>
          <button
            type="button"
            className="oi-voice-btn"
            aria-label={t("Cancel")}
            title={t("Cancel")}
            onClick={cancel}
          >
            <Icon name="close" size={18} />
          </button>
          <span ref={wave} className={blind ? "oi-wave is-blind" : "oi-wave"} aria-hidden="true">
            {Array.from({ length: BARS }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <span className="oi-num">0:{String(secs).padStart(2, "0")}</span>
          <button
            type="button"
            className="oi-voice-btn is-go"
            aria-label={t("Stop and write it down")}
            title={t("Stop and write it down")}
            onClick={stop}
          >
            <Icon name="check" size={18} stroke={2.4} />
          </button>
        </>
      )}
      {state === "working" && (
        <span className="oi-voice-wait" role="status">
          <span className="oi-sr">{t("Writing it down…")}</span>
          <i />
          <i />
        </span>
      )}
    </span>
  );
}

function Form({
  lang,
  t,
  all,
  nextId,
  onAdd,
  onClose,
  ask,
}: {
  lang: Lang;
  t: T;
  all: Customer[];
  nextId: string;
  onAdd: (order: Order) => void | Promise<void>;
  onClose: () => void;
  /** Set to what the sheet calls before it closes by Escape or a tap outside: true means "asked, stay open". */
  ask: React.RefObject<() => boolean>;
}) {
  const [customer, setCustomer] = useState("");
  const [day, setDay] = useState(days()[0]);
  const [time, setTime] = useState("07:00");
  const [rows, setRows] = useState<Row[]>([blank(0)]);
  const [tried, setTried] = useState(false);
  // Two ways in: pick each product, or write the order as the customer said it and let the reader lay it out.
  const [how, setHow] = useState<"pick" | "write" | "file">("write");
  const [file, setFile] = useState<string>("");
  // The file itself, for a signed-in company: it is sent to be read. Why it gave no order, when it did not.
  const picked = useRef<File | null>(null);
  const [fileWrong, setFileWrong] = useState("");
  const [words, setWords] = useState("");
  const [speaking, setSpeaking] = useState<Speaking>("idle");
  // Leaving with something entered is asked about first: a long order is not lost to a stray tap.
  const [leaving, setLeaving] = useState(false);
  const held =
    words.trim() !== "" || file !== "" || speaking !== "idle" || rows.some((r) => r.productId !== "");
  const heldNow = useRef(held);
  heldNow.current = held;
  useEffect(() => {
    ask.current = () => {
      if (!heldNow.current) return false;
      setLeaving(true);
      return true;
    };
    return () => {
      ask.current = () => false;
    };
  }, [ask]);
  const leave = () => (held ? setLeaving(true) : onClose());
  // Closing the tab or refreshing asks too, in the browser's own words.
  useEffect(() => {
    if (!held) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [held]);
  const [reading, setReading] = useState(false);
  // Written or spoken, the order says who it is for and when as well. The three fields under the box always show,
  // and follow the words as they change; one the person sets by hand stays as they set it.
  const [hand, setHand] = useState({ customer: false, day: false, time: false });
  const handNow = useRef(hand);
  handNow.current = hand;
  const [stuck, setStuck] = useState(false);
  const [noLines, setNoLines] = useState(false);
  // What the language model made of the words, where there is one: the lines, and who it is for and when. It is
  // asked once for any one wording, when spoken words arrive or when the order is read, whichever is first.
  const [seen, setSeen] = useState<Seen | null>(null);
  const asking = useRef<{ text: string; got: Promise<Seen> } | null>(null);
  // The model changed a field the person had not seen it change: they look before it is added.
  const [check, setCheck] = useState(false);
  // A file that has been read is not read again for a second press: its lines, and who and when it says.
  const fileRead = useRef<FileRead | null>(null);
  // A file is read as soon as it is chosen. `job` is that reading; `fileState` is what the file card says of it.
  const job = useRef<{ file: File; done: Promise<FileGot> } | null>(null);
  const [fileState, setFileState] = useState<"" | "reading" | "read">("");
  // The file was read and names no customer the company has: the person chooses.
  const [noWho, setNoWho] = useState(false);
  const wordsNow = useRef(words);
  wordsNow.current = words;
  // Speaking an order needs the server to write it down, which only a signed-in company has.
  const { real } = useApp();

  const customers = [...all].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  const products = [...PRODUCTS].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  const set = (key: number, to: Partial<Row>) =>
    setRows((now) => now.map((r) => (r.key === key ? { ...r, ...to } : r)));
  const filled = rows.filter((r) => r.productId);
  const badQty = (r: Row) => parseQty(r.qty) === null;
  const timeOk = /^\d\d:\d\d$/.test(time);
  const ready =
    how === "write"
      ? words.trim() !== ""
      : how === "file"
        ? // A signed-in company's file is asked who it is from, so the customer need not be chosen first.
          file !== "" && timeOk && (real || customer !== "")
        : customer !== "" && timeOk && filled.length > 0 && !filled.some(badQty);

  const readOnce = (text: string): Promise<Seen> => {
    if (asking.current?.text === text) return asking.current.got;
    const got = (async (): Promise<Seen> => {
      const none: Seen = { text, lines: null, customer: null, day: null, time: null };
      try {
        const res = await fetch("/api/read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            now: deskNow(),
            customers: all.map((c) => ({ code: c.code, en: c.name.en, el: c.name.el })),
          }),
        });
        const got = res.ok ? await res.json() : null;
        if (!Array.isArray(got?.lines)) return none;
        const h = got.heading ?? {};
        return {
          text,
          lines: got.lines as ReadLine[],
          customer: all.some((c) => c.code === h.customer) ? h.customer : null,
          day: typeof h.day === "string" && /^\d{4}-\d\d-\d\d$/.test(h.day) ? h.day : null,
          time: typeof h.time === "string" && /^\d\d:\d\d$/.test(h.time) ? h.time : null,
        };
      } catch {
        return none;
      }
    })();
    asking.current = { text, got };
    return got;
  };
  /** What the fields show when nobody has set them: the model's answer for these very words, else the rules'. */
  const headingOf = (text: string, model: Seen | null) => {
    const rules = readHeading(text, all, deskNow());
    const m = model && model.text === text.trim() ? model : null;
    return {
      customer: m?.customer ?? rules.customer ?? "",
      day: m?.day ?? rules.day ?? days()[0],
      time: m?.time ?? rules.time ?? "07:00",
    };
  };
  const said = useMemo(
    () => headingOf(words, seen),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, seen],
  );
  useEffect(() => {
    if (how !== "write") return;
    if (!hand.customer) setCustomer(said.customer);
    if (!hand.day) setDay(said.day);
    if (!hand.time) setTime(said.time);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [said, how]);
  /** Spoken words land in the box, and the model is asked about them straight away so the fields fill in. */
  const heard = (spoken: string) => {
    const before = wordsNow.current.trim();
    const next = before ? `${before} ${spoken}` : spoken;
    setWords(next);
    setCheck(false);
    void readOnce(next.trim()).then((got) => {
      if (wordsNow.current.trim() === got.text) setSeen(got);
    });
  };
  const byHand = {
    customer: (to: string) => (setCustomer(to), setHand((now) => ({ ...now, customer: true }))),
    day: (to: string) => (setDay(to), setHand((now) => ({ ...now, day: true }))),
    time: (to: string) => (setTime(to), setHand((now) => ({ ...now, time: true }))),
  };
  const wrong = how === "write" && stuck && (noLines || !customer || !timeOk);
  // A day the words name can be further off than the three on offer.
  const dayChoices = [...new Set([...days(), day])].sort();

  const why = (problem: unknown) =>
    problem === "size"
      ? t("Not read: this file is too big")
      : problem === "kind"
        ? t("Not read: this kind of file isn’t read")
        : problem === "empty"
          ? t("No order lines found in this file")
          : t("This file couldn’t be read");
  /**
   * Reads a file on the server: a spreadsheet's rows, the items in a photo or PDF, or the words of a voice note,
   * and who it is from and when. Nothing comes of it unless lines came out of it.
   */
  const readFile = async (chosen: File): Promise<FileGot> => {
    const idOf = (n: number) => `${nextId}-${n}`;
    const body = await smaller(chosen);
    if (body.size > 4_200_000) return { wrong: why("size") };
    // The file goes with the customer list and the day, so it can be asked who it is from and when.
    const form = new FormData();
    form.append("file", body, chosen.name);
    form.append(
      "customers",
      JSON.stringify(all.map((c) => ({ code: c.code, en: c.name.en, el: c.name.el }))),
    );
    form.append("now", deskNow());
    const res = await fetch("/api/read/file", { method: "POST", body: form });
    const got = res.status === 413 ? { problem: "size" } : await res.json().catch(() => null);
    if (!got || got.problem) return { wrong: why(got?.problem) };
    const heard = typeof got.heard === "string" ? got.heard : "";
    const spoken: Lang = /[\u0370-\u03ff]/.test(heard) ? "el" : "en";
    const sheet = Array.isArray(got.rows) ? sheetOrder(got.rows, PRODUCTS, idOf) : null;
    const lines: Line[] = sheet
      ? sheet.lines
      : Array.isArray(got.lines)
        ? linesFromRead(got.lines as ReadLine[], heard, heard ? spoken : lang, PRODUCTS, idOf)
        : heard
          ? readTyped(
              askedFor(readHeading(heard, all, deskNow()).rest, spoken, PRODUCTS),
              spoken,
              PRODUCTS,
              idOf,
            )
          : [];
    // A voice note that was heard but gave no lines is not thrown away: its words go into the box to be
    // put right and read from there.
    if (lines.length === 0 && heard.trim()) return { words: heard.trim() };
    if (lines.length === 0) return { wrong: why("empty") };
    const kind = got.kind === "sheet" || got.kind === "pdf" || got.kind === "audio" ? got.kind : "image";
    // Who it is from and when: the model's answer for a photo, PDF or voice note; for a spreadsheet, and
    // for a voice note with no model, what the app's own rules make of its heading or its words.
    const h = got.heading ?? null;
    const rules = sheet
      ? readHeading(sheet.heading, all, deskNow())
      : heard
        ? readHeading(heard, all, deskNow())
        : null;
    const says = {
      customer: all.some((c) => c.code === h?.customer) ? (h.customer as string) : (rules?.customer ?? null),
      day: typeof h?.day === "string" && /^\d{4}-\d\d-\d\d$/.test(h.day) ? h.day : (rules?.day ?? null),
      time: typeof h?.time === "string" && /^\d\d:\d\d$/.test(h.time) ? h.time : (rules?.time ?? null),
    };
    return {
      read: {
        file: chosen,
        lines,
        says,
        more: {
          ...(got.kind !== "sheet" && Array.isArray(got.lines) ? { readBy: "model" as const } : {}),
          attachment: {
            name: { en: chosen.name, el: chosen.name },
            kind,
            ...(heard ? { heard: heard.slice(0, 1500) } : {}),
            // Kept with the order, so it can be opened again from there.
            ...(typeof got.file === "string"
              ? {
                  href: `/api/read/file?key=${encodeURIComponent(got.file)}&name=${encodeURIComponent(chosen.name)}`,
                }
              : {}),
          },
        },
      },
    };
  };
  /** Puts what a file gave on the sheet: its customer and delivery into the fields a person has not set. */
  const taken = (chosen: File, got: FileGot) => {
    if (picked.current !== chosen) return;
    if ("wrong" in got) {
      setFileState("");
      return setFileWrong(got.wrong);
    }
    if ("words" in got) {
      // A voice note that was heard but gave no lines is not thrown away: its words go into the box to be put
      // right and read from there.
      setFileState("");
      setWords(got.words);
      setTried(false);
      return setHow("write");
    }
    fileRead.current = got.read;
    setFileState("read");
    setNoWho(true);
    const set = handNow.current;
    const { says } = got.read;
    if (!set.customer && says.customer) setCustomer(says.customer);
    if (!set.day && says.day) setDay(says.day);
    if (!set.time && says.time) setTime(says.time);
  };
  /** Starts reading a file the moment it is chosen, so it is read by the time the person has looked at the fields. */
  const begin = (chosen: File) => {
    const done = readFile(chosen).catch((): FileGot => ({ wrong: why("broken") }));
    job.current = { file: chosen, done };
    setFileState("reading");
    void done.then((got) => taken(chosen, got));
    return done;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!ready) return;
    const order = (lines: Line[], who = customer, at = `${day}T${time}`): Order => ({
      id: nextId,
      customer: all.find((c) => c.code === who)!,
      source: "typed",
      received: deskNow().slice(11),
      day: todayIs(),
      delivery: at,
      greet: { en: "", el: "" },
      bye: { en: "", el: "" },
      lines,
      sent: false,
      edited: false,
    });
    if (how === "file" && real && picked.current) {
      const chosen = picked.current;
      setReading(true);
      setFileWrong("");
      void (async () => {
        try {
          let read = fileRead.current?.file === chosen ? fileRead.current : null;
          if (!read) {
            // Still being read, or not started: wait for it. What it fills in is then new to the person.
            await (job.current?.file === chosen ? job.current.done : begin(chosen));
            read = fileRead.current?.file === chosen ? fileRead.current : null;
            if (!read) return;
          }
          // What the three fields show is what is added. A field the person set by hand stays as they set it; one
          // they did not is filled from the file, and the order then waits for one more press, so nothing they
          // have not seen is added.
          const who = hand.customer ? customer : (read.says.customer ?? customer);
          const on = hand.day ? day : (read.says.day ?? day);
          const at = hand.time ? time : (read.says.time ?? time);
          if (who !== customer) setCustomer(who);
          if (on !== day) setDay(on);
          if (at !== time) setTime(at);
          setNoWho(!who);
          if (!who) return;
          if (who !== customer || on !== day || at !== time) return setCheck(true);
          // Numbered now: another order may have taken the number the lines were read under.
          await onAdd({
            ...order(
              read.lines.map((l, i) => ({ ...l, id: `${nextId}-${i + 1}` })),
              who,
              `${on}T${at}`,
            ),
            ...read.more,
          });
        } catch {
          setFileWrong(why("broken"));
        } finally {
          setReading(false);
        }
      })();
      return;
    }
    if (how === "file") {
      // The open sample has nothing behind it to read a file: every upload becomes the same sample lines.
      const kind = /\.(xlsx?|csv)$/i.test(file) ? "sheet" : /\.pdf$/i.test(file) ? "pdf" : "image";
      setReading(true);
      setTimeout(
        () =>
          void Promise.resolve(
            onAdd({
              ...order(UPLOAD_SAMPLE.map((l, i) => ({ ...l, id: `${nextId}-${i + 1}` }))),
              attachment: { name: { en: file, el: file }, kind },
            }),
          ).finally(() => setReading(false)),
        900,
      );
      return;
    }
    if (how === "write") {
      // The pause stands in for the reader's work; the back end will answer here.
      const read = readHeading(words, all, deskNow());
      const idOf = (n: number) => `${nextId}-${n}`;
      const text = words.trim();
      // The language model reads the words, where there is one (a signed-in company with a key set). Anywhere
      // else, and whenever it gives no answer, the app's own rules read them. Never quicker than a blink, so the
      // button is seen to work.
      setReading(true);
      setCheck(false);
      void Promise.all([readOnce(text), new Promise((done) => setTimeout(done, 600))]).then(([got]) => {
        const lines =
          (got.lines && linesFromRead(got.lines, words, lang, PRODUCTS, idOf)) ??
          readTyped(read.rest, lang, PRODUCTS, idOf);
        // What the three fields show is what is added. Where the model's answer would change one the person has
        // not set, the fields change and the order waits for one more press, so nothing unseen is added.
        const now = headingOf(words, got);
        const who = hand.customer ? customer : now.customer;
        const on = hand.day ? day : now.day;
        const at = hand.time ? time : now.time;
        setSeen(got);
        setNoLines(lines.length === 0);
        if (!who || !/^\d\d:\d\d$/.test(at) || lines.length === 0) {
          setStuck(true);
          setReading(false);
          return;
        }
        if (who !== customer || on !== day || at !== time) {
          setCheck(true);
          setReading(false);
          return;
        }
        onAdd(order(lines, who, `${on}T${at}`));
      });
      return;
    }
    const lines: Line[] = filled.map((r, i) => {
      const pr = product(r.productId)!;
      const qty = parseQty(r.qty)!;
      const words = (l: Lang) =>
        [qtyText(qty, l), UNITS[r.unit].said[l], pr.short[l]].filter(Boolean).join(" ");
      return {
        id: `${nextId}-${i + 1}`,
        qty,
        unit: r.unit,
        said: { en: words("en"), el: words("el") },
        productId: r.productId,
        state: "sure",
        options: [],
      };
    });
    onAdd(order(lines));
  };

  return (
    <form onSubmit={submit} noValidate>
      <header className="oi-sheet-head">
        <span className="oi-tile is-32 g-ink" aria-hidden="true">
          <Icon name="pencil" size={16} />
        </span>
        <div>
          <h2 id="oi-new-title">{t("Add an order")}</h2>
          <span className="oi-sub">{t("For an order taken at the desk or on a call.")}</span>
        </div>
        <button type="button" className="oi-iconbtn is-28" aria-label={t("Close")} onClick={leave}>
          <Icon name="close" />
        </button>
      </header>

      <div className="oi-sheet-body">
        <div className="oi-tray oi-how" role="group" aria-label={t("How to enter the order")}>
          <button
            type="button"
            className="oi-way"
            aria-pressed={how === "write"}
            onClick={() => setHow("write")}
          >
            <Icon name="pencil" size={18} />
            {t("Write it out")}
          </button>
          <button
            type="button"
            className="oi-way"
            aria-pressed={how === "pick"}
            onClick={() => setHow("pick")}
          >
            <Icon name="box" size={18} />
            {t("Pick products")}
          </button>
          <button
            type="button"
            className="oi-way"
            aria-pressed={how === "file"}
            onClick={() => setHow("file")}
          >
            <Icon name="up" size={18} />
            {t("Upload a file")}
          </button>
        </div>

        {how === "write" && (
          <label className="oi-write">
            <span className="oi-label">{t("Who it is for, when, and what they want")}</span>
            <span className={tried && words.trim() === "" ? "oi-field is-area is-wrong" : "oi-field is-area"}>
              <textarea
                rows={4}
                value={words}
                readOnly={speaking !== "idle"}
                placeholder={
                  speaking === "listening"
                    ? t("Listening…")
                    : speaking === "working"
                      ? t("Writing it down…")
                      : t("Akti Hotel, Thursday 7am: 2 cs feta, 5 kg tomatoes, 3 olive oil")
                }
                onChange={(e) => (setWords(e.target.value), setCheck(false))}
              />
              {real && <Voice t={t} onState={setSpeaking} onWords={heard} />}
            </span>
            {/* What went wrong takes the place of the hint, so the fields under it stay in view. */}
            {!wrong && !check && (
              <span className="oi-sub">
                {t(
                  "Write it all in one go. Order Inbox reads the customer, the delivery and each line, and marks anything it is unsure of.",
                )}
              </span>
            )}
            {tried && words.trim() === "" && (
              <span className="oi-wrong" role="alert">
                {t("Write the order first")}
              </span>
            )}
          </label>
        )}

        {how === "file" && noWho && !customer && (
          <p className="oi-unread is-note" role="status">
            <Icon name="people" size={14} />
            {t("The file doesn’t say who it is for. Choose the customer below.")}
          </p>
        )}
        {(how === "write" || how === "file") && check && !wrong && (
          <p className="oi-unread is-note" role="status">
            <Icon name="check" size={14} stroke={2.4} />
            {t("Check who it is for and when, then add it.")}
          </p>
        )}
        {wrong && (
          <p className="oi-unread" role="alert">
            <Icon name="alert" size={14} />
            {!customer
              ? t("The words don’t say who it is for. Choose the customer below.")
              : !timeOk
                ? t("The words don’t say when it is wanted. Set the delivery below.")
                : t("That says who and when, but not what they want. Add the products.")}
          </p>
        )}

        <div>
          <span className="oi-label">{t("Customer")}</span>
          <Picker
            label={t("Customer")}
            searchLabel={t("Search")}
            noneLabel={t("Nothing matches")}
            value={customer}
            wide
            onChange={byHand.customer}
            choices={[
              { value: "", name: t("Choose a customer") },
              ...customers.map((c) => ({
                value: c.code,
                name: c.name[lang],
                meta: c.code,
                also: c.name[lang === "el" ? "en" : "el"],
              })),
            ]}
          />
          {tried && customer === "" && (how === "pick" || (how === "file" && !real)) && (
            <span className="oi-wrong" role="alert">
              {t("Choose who the order is for")}
            </span>
          )}
        </div>

        <div className="oi-pair">
          <div>
            <span className="oi-label">{t("Delivery day")}</span>
            <Picker
              label={t("Delivery day")}
              value={day}
              wide
              onChange={byHand.day}
              choices={dayChoices.map((d) => {
                const w = when(`${d}T00:00`, lang);
                return { value: d, name: `${w.weekday} ${w.day} ${w.month}` };
              })}
            />
          </div>
          <label>
            <span className="oi-label">{t("Time")}</span>
            <span className="oi-field">
              <input type="time" value={time} onChange={(e) => byHand.time(e.target.value)} />
            </span>
          </label>
        </div>

        {how === "file" && (
          <div>
            <span className="oi-label">{t("The customer’s file")}</span>
            <label className={tried && file === "" ? "oi-dropzone is-wrong" : "oi-dropzone"}>
              <input
                type="file"
                className="oi-sr"
                accept=".xlsx,.xls,.csv,.pdf,image/*,audio/*,.ogg,.opus,.m4a"
                onChange={(e) => {
                  picked.current = e.target.files?.[0] ?? null;
                  setFile(picked.current?.name ?? "");
                  setFileWrong("");
                  fileRead.current = null;
                  setNoWho(false);
                  setCheck(false);
                  // What an earlier file filled in does not carry over to this one; what was set by hand does.
                  job.current = null;
                  setFileState("");
                  if (real) {
                    if (!hand.customer) setCustomer("");
                    if (!hand.day) setDay(days()[0]);
                    if (!hand.time) setTime("07:00");
                    if (picked.current) void begin(picked.current);
                  }
                }}
              />
              {fileState === "reading" ? (
                <i className="oi-spin" aria-hidden="true" />
              ) : (
                <Icon name={file ? "check" : "up"} size={16} />
              )}
              <span>
                <b className="oi-clip">{file || t("Choose a file")}</b>
                <span className="oi-sub" aria-live="polite">
                  {fileState === "reading"
                    ? t("Reading the file…")
                    : fileState === "read" && fileRead.current
                      ? fill2(
                          fileRead.current.lines.length === 1
                            ? t("{n} line read. Check who it is for and when.")
                            : t("{n} lines read. Check who it is for and when."),
                          fileRead.current.lines.length,
                        )
                      : t("Excel, CSV, PDF, a photo of a written order, or a voice note")}
                </span>
              </span>
            </label>
            <span className="oi-sub">
              {t(
                "Order Inbox reads it into lines and marks any it is unsure of. You check them before sending.",
              )}
            </span>
            {tried && file === "" && (
              <span className="oi-wrong" role="alert">
                {t("Choose a file first")}
              </span>
            )}
            {fileWrong && (
              <span className="oi-wrong" role="alert">
                {fileWrong}
              </span>
            )}
          </div>
        )}

        {how === "pick" && (
          <>
            <span className="oi-label">{t("Order lines")}</span>
            <ul className="oi-newlines">
              {rows.map((r, i) => (
                <li key={r.key}>
                  <Picker
                    label={fill2(t("Product, line {n}"), i + 1)}
                    searchLabel={t("Search")}
                    noneLabel={t("Nothing matches")}
                    value={r.productId}
                    wide
                    onChange={(id) => set(r.key, { productId: id, unit: product(id)?.unit ?? r.unit })}
                    choices={[
                      { value: "", name: t("Choose a product") },
                      ...products.map((p) => ({
                        value: p.id,
                        name: p.name[lang],
                        meta: p.id,
                        also: p.name[lang === "el" ? "en" : "el"],
                      })),
                    ]}
                  />
                  <span className={tried && r.productId && badQty(r) ? "oi-field is-wrong" : "oi-field"}>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={r.qty}
                      aria-label={fill2(t("Quantity, line {n}"), i + 1)}
                      onChange={(e) => set(r.key, { qty: e.target.value })}
                      autoComplete="off"
                    />
                  </span>
                  <Picker
                    label={fill2(t("Unit, line {n}"), i + 1)}
                    value={r.unit}
                    wide
                    onChange={(u) => set(r.key, { unit: u })}
                    choices={(Object.keys(UNITS) as UnitId[]).map((u) => ({
                      value: u,
                      name: UNITS[u].short[lang],
                    }))}
                  />
                  <button
                    type="button"
                    className="oi-iconbtn"
                    aria-label={fill2(t("Remove line {n}"), i + 1)}
                    disabled={rows.length === 1}
                    onClick={() => setRows((now) => now.filter((x) => x.key !== r.key))}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </li>
              ))}
            </ul>
            {tried && filled.length === 0 && (
              <span className="oi-wrong" role="alert">
                {t("Add at least one product")}
              </span>
            )}
            {tried && filled.some(badQty) && (
              <span className="oi-wrong" role="alert">
                {t("Enter a quantity above zero")}
              </span>
            )}
            <div>
              <button
                type="button"
                className="oi-btn is-small"
                onClick={() => setRows((now) => [...now, blank(Math.max(...now.map((x) => x.key)) + 1)])}
              >
                <Icon name="plus" size={14} />
                {t("Add a line")}
              </button>
            </div>
          </>
        )}
      </div>

      {leaving && (
        <footer className="oi-sheet-foot is-asking" role="alertdialog" aria-labelledby="oi-leave-q">
          <span>
            <b id="oi-leave-q">{t("Discard this order?")}</b>
            <span className="oi-sub">{t("What you have entered will be lost.")}</span>
          </span>
          <span>
            <button type="button" className="oi-btn" autoFocus onClick={() => setLeaving(false)}>
              {t("Keep editing")}
            </button>
            <button type="button" className="oi-btn is-danger" onClick={onClose}>
              {t("Discard")}
            </button>
          </span>
        </footer>
      )}
      <footer className="oi-sheet-foot" hidden={leaving}>
        <span className="oi-sub oi-mono" style={{ fontSize: 11.5 }}>
          {nextId}
        </span>
        <span>
          <button type="button" className="oi-btn is-quiet" onClick={leave}>
            {t("Cancel")}
          </button>
          <button type="submit" className="oi-btn is-ink" disabled={reading}>
            <Icon name="check" />
            {reading
              ? t("Reading…")
              : how === "pick" || (how === "file" && fileState === "read")
                ? t("Add order")
                : t("Read and add")}
          </button>
        </span>
      </footer>
    </form>
  );
}

const fill2 = (text: string, n: number) => text.replace("{n}", String(n));
