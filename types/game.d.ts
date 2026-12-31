/* The shapes everything in index.html works on. Nothing here ships: tests/typecheck.js reads it next to the script.
   Loose is a field whose inside no code outside its own section should reach into. */
type Loose = any;
type Pos = 'QB'|'RB'|'WR'|'TE'|'OL'|'DL'|'LB'|'CB'|'S'|'K'|'P';
type Phase = 'regular'|'playoffs'|'done'|'resign'|'fa'|'draft'|'final';
type Id = number;

/** One column per stat; blankStats() makes an empty line. */
type StatLine = Record<string, number>;
interface SeasonLine { y: number; t: string; o: number; o0: number; a: number; s: StatLine; ch?: number; ru?: number; tm?: string; frSplit?: Loose }
/** A contract talk. d: what he asks a year, u: the most he can be worth, y: years. */
interface Talk { d: number; u: number; y: number; tries: number; walk: boolean; leave?: boolean; closed?: boolean; fa?: boolean|number; ext?: number; loyal?: Loose; [more: string]: Loose }
interface Player {
  id: Id; f: string; l: string; pos: Pos; age: number;
  /** null: free agent */
  tid: Id|null;
  bOvr: number; ovr: number; pot: number; pk: number; yrs: number; salary: number;
  s: StatLine; hist?: SeasonLine[]; car?: StatLine & { last?: string }; org: { t: string; y: number; rd: number; pk: number; tid: Id };
  neg?: Talk|null; opt?: number; ask?: number; spurn?: number; req?: boolean;
  inj?: Loose; sus?: Loose; aw?: Loose[]; gem?: number; bust?: number; [more: string]: Loose;
}
interface Team {
  id: Id; city: string; name: string; abbr: string; color: string; c2: string; conf: number; div: number;
  w: number; l: number; pf: number; pa: number; titles: number; hist: Loose[]; coach: Loose; gm: Loose; [more: string]: Loose;
}
interface Play { q: number; clk: number; pos: Id; down: number; togo: number; yl: number; type: string; txt: string; pid?: Id; pt?: Id; py?: number; sc: [number, number]; [more: string]: Loose }
interface Game {
  id: Id; h: Id; a: Id; played: boolean; hs: number; as: number; w?: Id; l?: Id; ot?: boolean;
  plays?: Play[]; box?: Loose[][]; bk?: Loose; wx?: Loose; [more: string]: Loose;
}
interface Pick { id: Id; y: number; rd: number; orig: Id; own: Id }
interface Offer { tid: Id; pid: Id; pl: Id[]; dp: Id[]; [more: string]: Loose }
interface League {
  v: number; year: number; phase: Phase; week: number;
  /** null: no career yet. -1: between jobs */
  user: Id|null;
  teams: Team[]; players: Player[]; picks: Pick[]; gms: Loose[]; sched: Game[][];
  po: { seeds: Loose[][]; round: number; rounds: Game[][] }|null;
  draft?: { order: Id[]; idx: number; pros: Player[]; /** starred prospects */ pins?: Id[]; [more: string]: Loose }|null; fae?: { stage: 'offer'|'results'|'done'; offers: Loose[]; [more: string]: Loose }|null;
  asg?: Loose; lot?: { y: number; pre: Id[]; ord: Id[]; odds: number[]; pending?: boolean };
  jobs?: Loose; away?: Loose; retired?: Loose; lastGame: Id|null; txid: Id; [more: string]: Loose;
}

/** The page over the screen. Its type says which other fields it has. */
type Sheet = SheetKind & { scroll?: number; ret?: Loose };
type SheetKind =
  | { type: 'admin'|'asg'|'skills' }
  | { type: 'book'; id: Id; bt?: string; ps?: number }
  | { type: 'game'; id: Id; gt?: string; team?: Id }
  | { type: 'gm'|'franchise'|'tx'; id: Id; pt?: string; tt?: string }
  | { type: 'neg'; id: Id; amt: number; yrs: number; ext?: 1; msg?: string; _msgSeen?: string; done?: { ok: boolean; fa?: boolean; [more: string]: Loose } }
  | { type: 'offers'; pid: Id; offers: Offer[] }
  | { type: 'player'; id: Id; confirm?: boolean; pt?: string }
  | { type: 'scor'; k: string }
  | { type: 'story'; id: Id; edition?: string }
  | { type: 'team'; id: Id; tt?: string };
type SheetOf<K extends SheetKind['type']> = Extract<SheetKind, { type: K }>;
interface LiveView { gid: Id; idx: number; speed: number; playing: boolean; freshBroadcast: boolean; tab: string; team: number; dx?: Record<string, boolean>; sb?: { games: Game[]; ttl: string }; plan?: Loose; [more: string]: Loose }
/** What is on screen. Never saved. */
type TradeSide = 'mine'|'theirs';
interface Screen {
  tab: string; market: string; sheet: Sheet|null; sheetStack: Sheet[]; live: LiveView|null;
  /** the two-tap button that is waiting for its second tap */
  cfm: string|null;
  menu: boolean; trade: { tid: Id|null; mine: Id[]; theirs: Id[]; mineP: Id[]; theirsP: Id[] }; [more: string]: Loose;
}
/* every element this page looks up is an HTML one */
interface ParentNode { querySelector(sel: string): HTMLElement|null; querySelectorAll(sel: string): NodeListOf<HTMLElement> }
interface Element { closest(sel: string): HTMLElement|null }
/** a button that is showing an answer: __go lifting away, __acc stamped yes or no, _sentT its timer */
interface HTMLElement { __go?: number; __acc?: number; _sentT?: number; skillTrigger?: Element|null }
/** A deal on the board and what the other club thinks of it. */
interface TradeView { mine: Player[]; theirs: Player[]; mineP: Pick[]; theirsP: Pick[]; userRoom: number; aiRoom: number; ok: boolean; pct: number; verdict: string; empty?: boolean; block?: boolean; cuts?: Loose[]; offer?: boolean }

/* ---- the live field ---- */
type Pair = [number, number];
type Joint = [number, number, number];           /* forward, right, up, in yards from between his feet */
type Side = -1|1;                                /* left, right */
/* what a man does besides running, from t0 to t1. sup: on his back */
type Move = { t0: number; t1: number } & (
  | { k: 'fall'; th: number; d?: number; up?: 1; sup?: 1; dive?: 1; cover?: 1; q9?: 1 }
  | { k: 'juke'|'spin'|'stum'; s: number }
  | { k: 'sarm'; q: FieldMan }
  | { k: 'held'; hit: number }
  | { k: 'wrap'; kind: 'gang' }
  | { k: 'truck'|'hurdle'|'rock'|'drag'|'ext' });
/* a man in the play while it is worked out: u, v where he is, vu, vv how fast, du, dv where he wants to go */
interface FieldMan {
  n: number; tm: number; pl: Player & { wt?: number }; u: number; v: number; vu: number; vv: number; du: number; dv: number; u0: number; top: number; big: number; k: number; ev: Move[];
  pr?: { b: FieldMan; d: FieldMan; st: number; lt9?: number }|null; mv?: number[]|null; downT?: number|null; on?: number|null; near?: number;
  missd?: number|null; ran?: 1; lat?: number; la?: number; lw?: 1; cd?: 1; dv9?: 1; spun?: 1; air?: 1; hard?: number; soft?: number; trail?: Loose; ln9?: Side; lane9?: Side;
  sc?: { t0: number; d: number; b: number; f: (T: number) => number[]; look?: 1; a: number[]; v: number[] };
}
/* one runner against one tackler */
interface Duel { q: FieldMan; c: FieldMan; s: number; l: number[]; n: number[]; sd: number; al: number; al8: number; x: number; y: number; front: boolean; lft: number; pw: number; gu: number; sees: number; busy: boolean; A9: Loose; how: string; path: Loose;
  R8(rating: string): number; pa(T: number): number[]; side(T: number, across: number, ahead: number): number[] }
interface Chase { d: number; E: number; left: number; e: number[]; de: number; f: number[]; x: number; s0: number; l0: number[]; al: number; la: number; near: boolean }
interface Pursuit { fits(q: FieldMan, k: Chase): boolean; run(q: FieldMan, c: FieldMan, k: Chase): void }

type ThrowKind = 'toss'|'flick'|'side'|'touch'|'deep'|'hot'|'quick'|'std'|'run';
type Mood = 'hips'|'knees'|'fold'|'drape'|'strap'|'call'|'sad'|'head'|'cele0'|'cele1'|'cele2'|'cele3'|'wave'|'flex'|'accuse'|'ready'|'point'|'pump'|'mike'|'brk'|'clap'|'spike';
interface BodyShape { X: number; Z: number; sw: number; hw: number; hip: number; feet: Joint[]; head: Joint; T: number; rs: number }
/* a tackle: r whose part he plays (tackler or carrier), T seconds since they met */
interface Contact { r: 't'|'c'; ty: 'wrap'|'hit'|'trip'|'gang'; T: number; F?: number; sup?: Loose }
interface OnGround { i: number; leg: number; push: number; br: number; head: number; sit: number; roll: number }
/* what a man is doing in one drawn frame. Numbers are amounts from 0 to 1 unless the name in the code says otherwise */
type PoseAmount = 'big'|'low'|'back'|'pedal'|'long'|'sprint'|'chop'|'sr'|'sr2'|'sm'|'block'|'pb'|'sway'|'wrap'|'held'|'stum'|'rk'|'hipt'|'qb'|'shuf'|'press'|'sc'|'yw'|'dk9'|'fall'|'mk'|'rk9'|'hur'|'hu'|'wl'|'toe'|'trk'|'spx'|'spn'|'spu'|'sps'|'hit'|'clamp'|'dn9'|'kn'|'pin'|'carry'|'cb'|'give'|'ga'|'pocket'|'swat'|'up'|'nod'|'shv'|'ext'|'show'|'st'|'idl'|'idk'|'rip'|'swim'|'roll'|'qhi'|'tb'|'tup'|'thr'|'sky'|'dvc'|'kick'|'strip';
interface Pose extends Partial<Record<PoseAmount, number>> {
  v: number; ph: number; mt: number; role?: string; mode?: ''|'three'|'ready'|'qb'|'wr'; ck?: string; mood?: Mood; tt?: ThrowKind; tk?: Contact|null; gr?: OnGround|null;
  sup?: Loose; lay?: Loose; dv?: Loose; und?: Loose; has?: boolean; hasBall?: boolean; lk?: number; one?: number|null; rs?: number;
  ms?: Pair; reach?: Joint; sa?: number[]; stiff?: Joint; plant?: Pair; bd9?: Pair; sig?: Pair; lg9?: Pair; pt9?: Joint; jk?: number[]; stg?: number[]; shoe?: number[]; grab?: [number, number, number, number];
  fg?: { k: 'punch'|'swat'; b: number; h: number; i: number }|null; boot?: { l: number; C: Joint; k: number; low: Loose }|null; arms?: Joint[]|null;
}
type Paired = 'hp'|'sh'|'feet'|'hand'|'knee'|'elbow';
type Single = 'head'|'ball'|'btip'|'hip'|'shoulder';
/* where every joint is */
interface Joints extends Record<Paired, Joint[]> { head: Joint; hip: Joint; shoulder: Joint; ball: Joint|null; btip?: Joint; so: Pair; lk?: number; tk?: number[]|null; dn?: boolean; ex?: number|null; tip?: number }
