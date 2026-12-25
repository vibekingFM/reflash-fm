"use client";

import { ArrowLeft, ArrowRight, ArrowSquareOut, FolderOpen, Lightbulb, MagnifyingGlass, Play, Shuffle, TerminalWindow, Wrench } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { EMPTY, TOOLS, addIdea, buildPrompt, installLine, type Draft, type Remix, type Tool } from "@/lib/buildPrompt";
import { CopyBlock } from "./CopyBlock";

export type IdeaExample = { text: string; name: string; owner: string; href: string };

const STEPS = [
  { id: "start", name: "Start" },
  { id: "idea", name: "Idea" },
  { id: "tool", name: "Your tool" },
  { id: "go", name: "Go" },
] as const;
const HANDS = ["Play the keys", "Tap in a beat", "Turn knobs and listen"];
const MOODS = ["Warm", "Dark", "Dusty", "Clean", "Strange", "Playful"];
const CHANGES = ["Make it simpler to use.", "Give it new sounds.", "Redraw the screen.", "Add a way to save my ideas.", "Make it play by itself."];
const DEVICES = ["M-VAVE FM-1", "M-VAVE SMK-37 Pro"];

/* The draft lives outside React and in this tab's sessionStorage, so listening to an example does not lose it.
   ?remix=<firmware id> (from a firmware's page or the player) starts the flow with that firmware chosen. */
const KEY = "synthcoders-build";
let draft: Draft | null = null;
const listeners = new Set<() => void>();
function read(): Draft {
  if (draft) return draft;
  let saved: Partial<Draft> = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
  } catch {}
  const remix = new URLSearchParams(location.search).get("remix");
  draft = { ...EMPTY, ...saved, ...(remix ? { start: "remix" as const, remix, ...(saved.remix === remix ? {} : { idea: "" }) } : {}) };
  if (!(draft.tool in TOOLS)) draft.tool = "claude";
  return draft;
}
function change(next: Partial<Draft>) {
  draft = { ...read(), ...next };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
    // the next visit reads the address again
    if (!listeners.size) draft = null;
  };
};
const onHash = (l: () => void) => {
  addEventListener("hashchange", l);
  return () => removeEventListener("hashchange", l);
};
/** Where someone is comes from the address (#idea), so the phone's back button goes one step back. */
const readStep = () => {
  const i = STEPS.findIndex((s) => `#${s.id}` === location.hash);
  return i >= 0 ? i : new URLSearchParams(location.search).has("remix") ? 1 : 0;
};

const go = (i: number) => {
  location.hash = STEPS[i].id;
};

export function BuildFlow({ ideas }: { ideas: IdeaExample[] }) {
  const d = useSyncExternalStore(subscribe, read, () => EMPTY);
  const step = useSyncExternalStore(onHash, readStep, () => 0);
  const [list, setList] = useState<Remix[] | null>(null);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const needsList = d.start === "remix";
  useEffect(() => {
    if (!needsList || list) return;
    let off = false;
    fetch("/build/remix.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((l: Remix[]) => !off && setList(l))
      .catch(() => !off && setFailed(true));
    return () => {
      off = true;
    };
  }, [needsList, list]);

  // A new step starts at its heading, for eyes and for screen readers; not on the first view.
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    top.current?.scrollIntoView({ block: "start" });
    top.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, [step]);

  const remix = d.start === "remix" ? (list?.find((r) => r.id === d.remix) ?? null) : null;
  const prompt = buildPrompt(d, remix);
  const ready = d.start !== "remix" || !!remix;
  return (
    <div ref={top} className="scroll-mt-4">
      <ol className="build-steps" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => go(i)} className={i <= step ? "is-on" : ""} aria-current={i === step ? "step" : undefined} disabled={i > 1 && !ready}>
              {s.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="build-grid">
        <div>
          {step === 0 && <Start d={d} list={list} failed={failed} />}
          {step === 1 && <Idea d={d} remix={remix} loading={needsList && !remix && !failed && !list} ideas={ideas} />}
          {step === 2 && <PickTool d={d} />}
          {step === 3 && <Go d={d} prompt={prompt} />}

          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" className="button" onClick={() => go(step - 1)}>
                <ArrowLeft size={18} aria-hidden="true" /> Back
              </button>
            ) : (
              <span />
            )}
            {step < 3 && (
              <button type="button" className="button button-cta" onClick={() => go(step + 1)} disabled={!ready}>
                {step === 1 && !d.idea.trim() ? "Skip, I have no idea yet" : "Next"} <ArrowRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          {!ready && step === 0 && <p className="mt-2 mb-0 text-right text-sm text-fg-2">Pick a firmware first.</p>}
        </div>

        {step < 3 && (
          <aside className="build-preview" aria-label="Your prompt so far">
            <p className="mt-0 mb-1 font-semibold">Your prompt</p>
            <p className="mt-0 mb-3 text-sm text-fg-2">It writes itself while you choose. You copy it at the end.</p>
            <pre>{prompt}</pre>
          </aside>
        )}
      </div>
    </div>
  );
}

function Heading({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <>
      <h2 tabIndex={-1} className="m-0 text-2xl font-semibold tracking-tight outline-none md:text-3xl">
        {children}
      </h2>
      {sub && <p className="mt-2 mb-0 max-w-[60ch] text-fg-2">{sub}</p>}
    </>
  );
}

function Option({ on, onClick, icon, title, children }: { on: boolean; onClick: () => void; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <button type="button" className="build-option" aria-pressed={on} onClick={onClick}>
      {icon}
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-fg-2">{children}</span>
      </span>
    </button>
  );
}

function Start({ d, list, failed }: { d: Draft; list: Remix[] | null; failed: boolean }) {
  const [q, setQ] = useState("");
  const [otherDevice, setOther] = useState(false);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = (list ?? []).filter((r) => words.every((w) => `${r.name} ${r.owner} ${r.device}`.toLowerCase().includes(w)));
    const chosen = hits.find((r) => r.id === d.remix) ?? list?.find((r) => r.id === d.remix);
    const first = hits.filter((r) => r !== chosen).slice(0, chosen ? 11 : 12);
    return chosen ? [chosen, ...first] : first;
  }, [list, q, d.remix]);
  const other = otherDevice || !DEVICES.includes(d.device);
  return (
    <>
      <Heading>What do you want to start from?</Heading>
      <div className="mt-5 grid gap-3">
        <Option on={d.start === "new"} onClick={() => change({ start: "new" })} icon={<Lightbulb size={26} aria-hidden="true" />} title="A new idea">
          We help you put it into words.
        </Option>
        <Option on={d.start === "remix"} onClick={() => change({ start: "remix" })} icon={<Shuffle size={26} aria-hidden="true" />} title="A firmware I like">
          Take one from the catalog and change it. Its maker stays credited.
        </Option>
        <Option on={d.start === "own"} onClick={() => change({ start: "own" })} icon={<Wrench size={26} aria-hidden="true" />} title="My own firmware">
          You already have one and want to make it better.
        </Option>
      </div>

      {d.start === "remix" && (
        <div className="mt-6">
          <label className="build-search">
            <MagnifyingGlass size={18} aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, maker or synth" aria-label="Search firmware" />
          </label>
          {failed && <p className="text-fg-2">The list did not load. Reload the page to try again.</p>}
          {!list && !failed && <p className="text-fg-2">Loading the catalog</p>}
          {list && !shown.length && <p className="text-fg-2">Nothing found. Try another word.</p>}
          <ul className="build-picks">
            {shown.map((r) => (
              <li key={r.id}>
                <button type="button" aria-pressed={r.id === d.remix} onClick={() => change({ remix: r.id })}>
                  <span className="build-pic">
                    {r.image && (
                      // eslint-disable-next-line @next/next/no-img-element -- same pictures as in the catalog
                      <img src={r.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
                    )}
                  </span>
                  <span className="block font-semibold">{r.name}</span>
                  <span className="block text-sm text-fg-2">by {r.owner}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {d.start === "own" && (
        <label className="mt-6 block">
          <span className="mb-2 block font-semibold">Where is it?</span>
          <input className="build-input" value={d.own} onChange={(e) => change({ own: e.target.value })} placeholder="GitHub address or folder on your computer" />
        </label>
      )}

      {d.start !== "remix" && (
        <fieldset className="build-set">
          <legend>For which synth?</legend>
          <div className="build-chips">
            {DEVICES.map((x) => (
              <button key={x} type="button" aria-pressed={!other && d.device === x} onClick={() => (setOther(false), change({ device: x }))}>
                {x}
              </button>
            ))}
            <button type="button" aria-pressed={other} onClick={() => (setOther(true), change({ device: "" }))}>
              Another one
            </button>
          </div>
          {other && (
            <>
              <input className="build-input mt-3" value={d.device} onChange={(e) => change({ device: e.target.value })} placeholder="Brand and model" aria-label="Brand and model" />
              <p className="mt-2 mb-0 text-sm text-fg-2">
                Not every synth can run custom firmware. <Link href="/build/bases#port-h">See what it takes</Link> first.
              </p>
            </>
          )}
        </fieldset>
      )}
    </>
  );
}

function Idea({ d, remix, loading, ideas }: { d: Draft; remix: Remix | null; loading: boolean; ideas: IdeaExample[] }) {
  const isNew = d.start === "new";
  return (
    <>
      <Heading sub="Half a sentence is enough, in any language. Your agent asks if something is unclear.">
        {isNew ? "What should it do?" : remix ? `What would you change about ${remix.name}?` : "What should change?"}
      </Heading>
      {loading && <p className="text-fg-2">Loading the firmware</p>}
      {remix && (
        <p className="mt-3 mb-0 text-sm text-fg-2">
          {remix.name} is {remix.owner}&apos;s work
          {remix.licence ? `, under the ${remix.licence} licence` : ". It states no licence, so ask before you publish your version"}.{" "}
          {remix.player && (
            <a href={remix.player} target="_blank" rel="noopener">
              Play it first
            </a>
          )}
        </p>
      )}
      <textarea
        className="build-input mt-5"
        rows={4}
        value={d.idea}
        onChange={(e) => change({ idea: e.target.value })}
        aria-label="Your idea"
        placeholder={isNew ? "Something that hums along while I read" : "Bigger letters and softer sounds"}
      />
      {isNew ? (
        <>
          <p className="mt-6 mb-2 font-semibold">No idea? Tap one, or listen to a firmware that does it.</p>
          <ul className="build-ideas">
            {ideas.map((i) => (
              <li key={i.text}>
                <button type="button" onClick={() => change({ idea: addIdea(d.idea, i.text) })}>
                  {i.text}
                </button>
                <a href={i.href} target="_blank" rel="noopener" aria-label={`Play ${i.name} by ${i.owner} in a new tab`}>
                  <Play size={16} weight="fill" aria-hidden="true" />
                  {i.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="build-chips mt-3">
          {CHANGES.map((c) => (
            <button key={c} type="button" onClick={() => change({ idea: addIdea(d.idea, c) })}>
              {c.replace(/\.$/, "")}
            </button>
          ))}
        </div>
      )}
      <Chips legend="What will your hands do?" options={HANDS} value={d.hands} onPick={(hands) => change({ hands })} />
      <Chips legend="How should it feel?" options={MOODS} value={d.mood} onPick={(mood) => change({ mood })} />
    </>
  );
}

function Chips({ legend, options, value, onPick }: { legend: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <fieldset className="build-set">
      <legend>
        {legend} <span className="font-normal text-fg-2">If you like</span>
      </legend>
      <div className="build-chips">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={o === value} onClick={() => onPick(o === value ? "" : o)}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PickTool({ d }: { d: Draft }) {
  return (
    <>
      <Heading sub="A coding agent is a program on your computer. You tell it what you want and it writes the code. You need one of these; most need a paid plan.">Which coding agent do you use?</Heading>
      <div className="mt-5 grid gap-3">
        {(Object.keys(TOOLS) as Tool[]).map((k) => (
          <Option key={k} on={d.tool === k} onClick={() => change({ tool: k })} icon={<TerminalWindow size={26} aria-hidden="true" />} title={TOOLS[k].name}>
            {TOOLS[k].by && `By ${TOOLS[k].by}. `}
            {TOOLS[k].hint}
          </Option>
        ))}
      </div>
    </>
  );
}

function Go({ d, prompt }: { d: Draft; prompt: string }) {
  const t = TOOLS[d.tool];
  const agent = d.tool === "other" ? "your agent" : t.name;
  const hear = d.device === "M-VAVE FM-1" || d.device === "M-VAVE SMK-37 Pro" || d.start === "remix";
  return (
    <>
      <Heading sub="From here on you work on your computer, not on this page.">Take it to {agent}</Heading>
      <ol className="build-go">
        <li>
          <h3>Teach {agent} about synths, once</h3>
          <p>
            Paste this line into your terminal. It adds our synth-firmware skill, which knows how to build and how not to break your synth. No terminal, or it does not
            work? Go on, the prompt tells {agent} where to get it.
          </p>
          <CopyBlock label="Line for the terminal" text={installLine(d.tool)} />
          {t.start && (
            <p className="mt-3 text-sm">
              <a href={t.start} rel="noopener" target="_blank" className="inline-flex items-center gap-1">
                New to {t.name}? Set it up first <ArrowSquareOut size={14} aria-hidden="true" />
              </a>
            </p>
          )}
        </li>
        <li>
          <h3>Paste your prompt</h3>
          <p>Open {agent} in a new, empty folder and paste this. It asks you a few questions, then it builds.</p>
          <CopyBlock label="Your prompt" text={prompt} />
        </li>
        <li>
          <h3>Try the result in your browser</h3>
          <p>You get a file that ends in .fwsc. {hear ? "Open it in our player and hear it before it goes on your synth." : "Our player runs files for the FM-1 and the SMK-37."}</p>
          <Link href="/play/open" className="button">
            <FolderOpen size={18} aria-hidden="true" /> Open a .fwsc file
          </Link>
          <p className="mt-3">Something is off? Tell {agent} what you heard and saw, in plain words, and try again.</p>
        </li>
        <li>
          <h3>Put it on your synth</h3>
          <p>
            Ask {agent} to walk you through it. <Link href="/about#safety">Back up your projects first</Link>, custom firmware can erase them.
          </p>
        </li>
        <li>
          <h3>Share it</h3>
          <p>
            Ask {agent} to put it on GitHub with a release. Then <Link href="/submit">submit it</Link>, and it gets its own page here with your name on it.
          </p>
        </li>
      </ol>
    </>
  );
}
