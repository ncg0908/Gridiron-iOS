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
  | { k: 'fall'; th: number; d?: number; up?: 1; sup?: 1; flip?: Loose; dive?: 1; tk?: 1; cover?: 1; q9?: 1 }
  | { k: 'juke'|'spin'|'stum'; s: number }
  | { k: 'sarm'; q: FieldMan }
  | { k: 'held'; hit: number }
  | { k: 'wrap'; kind: 'gang' }
  | { k: 'truck'|'hurdle'|'rock'|'drag'|'ext' });
/* a man in the play while it is worked out: u, v where he is, vu, vv how fast, du, dv where he wants to go */
interface FieldMan {
  n: number; tm: number; pl: Player & { wt?: number }; u: number; v: number; vu: number; vv: number; du: number; dv: number; u0: number; top: number; big: number; k: number; ev: Move[];
  pr?: Block|null; mv?: number[]|null; downT?: number|null; on?: number|null; near?: number;
  missd?: number|null; ran?: 1; lat?: number; la?: number; lw?: 1; cd?: 1; dv9?: 1; spun?: 1; air?: 1; hard?: number; soft?: number; trail?: Loose; /* how much room he is giving while the ball is in the air */ rm?: number; ln9?: Side; lane9?: Side;
  ko?: Loose; after?: Loose; as?: Loose; asT?: Loose; aw?: Loose; bm9?: Loose; brain?: Loose; brain0?: Loose; bt?: Loose; ca?: Loose; cel?: Loose; chs?: Loose; cl?: Loose; cov?: Loose; cq?: Loose; cs?: Loose; cs8?: Loose; cs9?: Loose; cw?: Loose; dbl?: Loose; dist: number; dq?: Loose; drift?: Loose; dt0?: Loose; dt9?: Loose; edb?: Loose; edg?: Loose; edt?: Loose; edy?: Loose; en: number; fa?: Loose; face?: Loose; fake?: Loose; far?: Loose; fd?: Loose; fe?: Loose; fix?: Loose; fr: number; fv?: Loose; fz?: Loose; g9?: Loose; gap?: Loose; got?: Loose; grab?: Loose; hd8?: Loose; hd9?: Loose; hp?: Loose; hs: number[][]; hu?: Loose; idl?: Loose; jm?: Loose; job?: Loose; keep?: Loose; key?: Loose; late?: Loose; lk: number; ln?: Loose; ls9?: Loose; mr9?: Loose; pa?: Loose; path?: Loose; ph: number; ph0: number; pile?: Loose; pro?: Loose; pu?: Loose; pullLane?: Loose; pv?: Loose; qr?: Loose; r9: number; ra?: Loose; rch?: Loose; rel: number; retP?: Loose; rp?: Loose; run9: boolean; rv?: Loose; rvs?: Loose; rvs9?: Loose; sd9?: Loose; shd?: Loose; side?: Loose; sk?: Loose; sk9?: Loose; skT?: Loose; skt?: Loose; slot: string; so?: Loose; sq?: Loose; stay?: Loose; sx?: Loose; tau: number;legs:number; th: number; th0?: Loose; trp?: Loose; upd?: Loose; v0: number; w: number; wk?: Loose; wo?: Loose; wt9?: Loose; wx?: Loose; z?: Loose;
  sc?: { t0: number; d: number; b: number; f: (T: number) => number[]; look?: 1; a: number[]; v: number[] };
  bz?: Loose; cv?: Loose; fan?: Loose; pick?: Loose; pr0?: Loose; run?: Loose; shT?: Loose; tag?: Loose; tags?: Loose; vx?: Loose; vy?: Loose; x?: Loose; y?: Loose;
}
/* one runner against one tackler */
interface Duel { q: FieldMan; c: FieldMan; s: number; l: number[]; n: number[]; sd: number; al: number; al8: number; x: number; y: number; front: boolean; lft: number; pw: number; gu: number; sees: number; busy: boolean; A9: Loose; how: string; path: Loose;
  R8(rating: string): number; pa(T: number): number[]; side(T: number, across: number, ahead: number): number[] }
interface Chase { d: number; E: number; left: number; e: number[]; de: number; f: number[]; x: number; s0: number; l0: number[]; al: number; la: number; near: boolean }
interface Pursuit { fits(q: FieldMan, k: Chase): boolean; run(q: FieldMan, c: FieldMan, k: Chase): void }

type ThrowKind = 'toss'|'flick'|'side'|'touch'|'deep'|'hot'|'quick'|'std'|'run';
type Mood = 'hips'|'knees'|'fold'|'drape'|'strap'|'call'|'sad'|'head'|'cele0'|'cele1'|'cele2'|'cele3'|'cele4'|'cele5'|'first'|'nope'|'aim'|'wave'|'flex'|'accuse'|'ready'|'point'|'pump'|'mike'|'brk'|'clap'|'spike';
interface BodyShape { X: number; Z: number; sw: number; hw: number; hip: number; feet: Joint[]; head: Joint; T: number; rs: number }
/* a tackle: r whose part he plays (tackler or carrier), T seconds since they met */
interface Contact { r: 't'|'c'; ty: 'wrap'|'hit'|'trip'|'gang'; T: number; /* which shoulder */ sd?: number; F?: number; sup?: Loose; /* how his free leg comes off the ground */ kicks?: number }
interface OnGround { i: number; leg: number; push: number; br: number; head: number; sit: number; roll: number; /* the leg that comes over as he lands */ whip: number; /* how far his legs have come to rest */ rest: number }
/* what a man is doing in one drawn frame. Numbers are amounts from 0 to 1 unless the name in the code says otherwise */
type PoseAmount = 'big'|'low'|'back'|'pedal'|'long'|'sprint'|'chop'|'sr'|'sr2'|'sm'|'block'|'pb'|'sway'|'wrap'|'held'|'stum'|'rk'|'hipt'|'qb'|'shuf'|'press'|'sc'|'yw'|'dk9'|'fall'|'flip'|'mk'|'rk9'|'wl'|'toe'|'spn'|'hit'|'clamp'|'dn9'|'kn'|'pin'|'carry'|'cb'|'give'|'ga'|'pocket'|'swat'|'up'|'nod'|'stop'|'sink'|'over'|'fire'|'turn9'|'dig9'|'past'|'shv'|'ext'|'show'|'st'|'idl'|'idk'|'rip'|'swim'|'roll'|'qhi'|'tb'|'tup'|'thr'|'sky'|'dvc'|'kick'|'strip';
/* the recorded body he has just now: how much of him it is (w), its numbers (q, see `recorded men` in index.html) and which feet are on the ground */
interface Recorded { w: number; q: Float32Array; down: boolean[] }
interface Pose extends Partial<Record<PoseAmount, number>> {
  rec?: Recorded;
  v: number; ph: number; mt: number; role?: string; mode?: ''|'three'|'two'|'ready'|'qb'|'wr'; ck?: string; mood?: Mood; tt?: ThrowKind; tk?: Contact|null; gr?: OnGround|null;
  sup?: Loose; lay?: Loose; dv?: Loose; und?: Loose; has?: boolean; hasBall?: boolean; lk?: number; one?: number|null; rs?: number;
  ms?: Pair; reach?: Joint; sa?: number[]; stiff?: Joint|null; plant?: Pair; bd9?: Pair; sig?: Pair; lg9?: Pair; pt9?: Joint; mv?: { m: Keyed; t: number; s: number; k: number; pin: Loose }|null; fsd?: number; stg?: number[]; shoe?: number[]; grab?: [number, number, number, number];
  fg?: { k: 'punch'|'swat'|'surge'; b: number; h: number; i: number }|null; boot?: { l: number; C: Joint; k: number; low: Loose }|null; arms?: Joint[]|null;
}
type Paired = 'hp'|'sh'|'feet'|'hand'|'knee'|'elbow';
type Single = 'head'|'ball'|'btip'|'hip'|'shoulder';
/* the same with every amount filled in from STILL; what is still missing here is not going on at all */
type Rare = 'sr'|'sr2'|'thr'|'kick'|'strip'|'idl'|'rip'|'swim'|'cb';
type FullPose = Omit<Pose, PoseAmount> & Record<Exclude<PoseAmount, Rare>, number> & Partial<Record<Rare, number>> & { mode: '' | 'three'|'two'|'ready'|'qb'|'wr'; mood: Mood };
/* where every joint is */
interface Joints extends Record<Paired, Joint[]> { head: Joint; hip: Joint; shoulder: Joint; ball: Joint|null; btip?: Joint; so: Pair; lk?: number; tk?: number[]|null; dn?: boolean; ex?: number|null; tip?: number;
  /** for the solid model, left and right: how far the fingers are closed (0 to 1), how far the wrist is cocked back, in radians */ grip?: number[]; palm?: number[];
  /** how stiff and pointed the kicking foot is, 0 to 1 */ lock?: number;
  /** how straight each index finger is held (1 is pointing), and how far the head is bent down */ point?: number[]; nod?: number }

/* ---- the shapes the engine and the painter hand to each other ---- */
interface At { u: number; v: number; vu: number; vv: number; sp: number }
/* a way over the grass, timed */
interface Path { t0: number; T: number; len: number; at(t: number): number[]; near(u: number, v: number): At & { t: number }; end(): At; slow(k: number): void; shift(d: number): void; pts?: Loose; b?: Loose; o?: Loose }
/* the edges of the field, in yards from the ball */
interface Bounds {
  uMax: number; uMin: number; vHi: number; vLo: number;
  /* only there when the play has one */ uz?: Loose;
}
/* how a run ends */
interface CarryResult {
  P: Path; Tc: number;
  /* only there when the play has one */ Tgl?: Loose; dir?: Loose; end?: Loose; fwd?: Loose; oob?: Loose; score?: Loose; stop?: Loose;
}
/* what the play-by-play says happened */
interface PlayFacts {
  dk: (kind: string, side?: number) => number|null; gain: number; has: (kind: string) => boolean; kind: string; m: Record<string, Loose>; o: number; p: Play & Record<string, Loose>; post: number[]; td: boolean; toGoal: number; txt: string; yl: number;
  /* only there when the play has one */ fum?: Loose; int?: Loose; oob?: Loose; saf?: Loose; ta?: Loose;
}
/* who has the ball (h) or where it flies (a), from t0 to t1 */
interface Leg {
  A: number[]; B: number[]; a: FieldMan; h: number; k: string; t0: number; t1: number; z0: number; z1: number;
  /* only there when the play has one */ a0?: Loose; dead?: Loose; down?: Loose; gold?: Loose; hold?: Loose; k2?: Loose; name?: Loose; oob?: Loose; quiet?: Loose; sp?: Loose; toss?: Loose; up?: Loose; yd?: Loose;
  soft?: Loose;
}
/* a blocker b and the man d he has */
interface Block<M = FieldMan> {
  b: M; d: M; e: number; k: string; ph: number; pi: number; r: number; st: number; t: number;
  /* only there when the play has one */ a?: Loose; cmb?: Loose; hk?: Loose; hp?: number; hl?: Loose; hq?: Loose; hs?: Loose; ht?: Loose; lead?: Loose; lt9?: Loose; pk?: Loose; pull?: Loose; ret?: Loose; s?: Loose; st9?: Loose; sw?: Loose; t3?: Loose; vu?: Loose; vv?: Loose;
  n?: Loose; o?: Loose; t1?: Loose;
}
/* one play while it is worked out */
interface LivePlay {
  gun: number|boolean; tg?: Loose; D: Record<string, Loose>; I: PlayFacts; K: Record<string, Loose>; M: Bounds; O: Record<string, Loose>; P0: number; R: () => number; TR: number[][]; Ta: number; Tc: number; Td: number; Tm: number; Tr: number; Tsnap: number; air: (...how: Loose[]) => void; bad: number; ball: Leg[]; by: number; by2: Record<string, FieldMan>; clash: number[][]; crowd: number; df: number; dir: number; end: number; f: string; fx: Loose[]; g: Game; i: number; m: Record<string, Loose>; men: FieldMan[]; miss: number; nm: (q: FieldMan) => string; o: number; opt: Record<string, Loose>; pairs: Block[]; rr: (a: number, b: number) => number; seg: (k: string, q: FieldMan, t0: number, t1: number, more?: Loose) => void; setEnd: (t: number) => void; sg: number; tf: number; yd: (q: FieldMan) => Loose;
  /* only there when the play has one */ Tgl?: Loose; any9?: Loose; b9?: Loose; back?: Loose; big?: Loose; bk9?: Loose; blast?: Loose; down9?: number; stood?: number; ols?: number; off9?: number; bookShove?: Loose; boot?: Loose; bpc?: Loose; bpu?: Loose; bpv?: Loose; brA?: Loose; brR?: Loose; brk?: Loose; calm?: Loose; car?: Loose; carP?: Loose; cont?: Loose; creditStop?: Loose; cut9?: Loose; cutT?: Loose; cuts?: Loose; cv?: Loose; dead?: Loose; dg?: Loose; dgM?: Loose; dn?: Loose; dp?: Loose; dpi?: Loose; drT?: Loose; draw?: Loose; drop?: Loose; dv?: Loose; dv9?: Loose; dvT?: Loose; early?: Loose; erl?: Loose; err1?: Loose; esc?: Loose; ev?: Loose; ext?: Loose; extd?: Loose; fU?: Loose; fakeT?: Loose; fg?: Loose; fh9?: Loose; fin?: Loose; fr?: Loose; free?: Loose; fumT?: Loose; fwd?: Loose; gT?: Loose; gang?: Loose; gof?: Loose; good?: Loose; goodNo?: Loose; got?: Loose; gpH?: Loose; gpN?: Loose; gpT?: Loose; heap?: Loose; hit?: Loose; hurr?: Loose; hurryBy?: Loose; hurryMan?: Loose; hurryRead?: Loose; hv?: Loose; hvv?: Loose; ic?: Loose; imp?: Loose; incEnd?: Loose; jT?: Loose; kind?: Loose; kl?: Loose; krV?: Loose; lastW?: Loose; lat?: Loose; latS?: Loose; ld9?: Loose; ldT?: Loose; lines?: Loose; ln?: Loose; lo9?: Loose; loose?: Loose; lossK?: Loose; lossT?: Loose; mesh?: Loose; mis?: Loose; mtT?: Loose; mv9?: Loose; mvs?: Loose; nearTk?: Loose; noRet?: Loose; nw9?: Loose; nx?: Loose; obr?: Loose; os?: Loose; over?: Loose; p?: Loose; pan?: Loose; pass?: Loose; pbRec?: Loose; pbStop?: Loose; pick?: Loose; pickStop?: Loose; pk9?: Loose; pkv?: Loose; pt?: Loose; qhit?: Loose; rch?: Loose; rec?: Loose; recF?: Loose; recL?: Loose; rel?: Loose; res?: Loose; returnCredit?: Loose; rg?: Loose; rgT?: Loose; rid?: Loose; rnear?: Loose; rrN?: Loose; rrT?: Loose; rts?: Loose; run?: Loose; runMarkReach?: Loose; rvq?: Loose; rz?: Loose; sack?: Loose; score?: Loose; scrn?: Loose; selfStripForce?: Loose; selfStripGap?: Loose; selfStripShell?: Loose; selfStripSlip?: Loose; sf9?: Loose; sh?: Loose; shv?: Loose; side?: Loose; six?: Loose; skId?: Loose; skR?: Loose; skT?: Loose; slf?: Loose; slip?: Loose; slipF?: Loose; slow?: Loose; spot?: Loose; spotd?: Loose; st?: Loose; stp?: Loose; stripCustody?: Loose; swContact?: Loose; swRoute?: Loose; t?: Loose; tee?: Loose; tg?: Loose; thru?: Loose; tip?: Loose; tk?: Loose; tkErr?: Loose; tkId?: Loose; tkSide?: Loose; tkT?: Loose; tkk?: Loose; tkm?: Loose; tr?: Loose; trk?: Loose; tt?: Loose; turn?: Loose; upT?: Loose; vd?: Loose; wC?: Loose; wL?: Loose; wLm?: Loose; wLu?: Loose; wLv?: Loose; wN?: Loose; wU?: Loose; wV?: Loose; wait?: Loose; why?: Loose; win?: Loose; wt?: Loose; zeroStripCustody?: Loose; zw?: Loose;
  Tgo?: Loose; Ts?: Loose; fell?: 1; heels?: 1; /* when the man with the sack is back on his feet, and where he walks to */ up9?: number; wk9?: number[]; after?: Loose; bfd?: Loose; bfm?: Loose; bft?: Loose; bnA?: Loose; bnN?: Loose; bnS?: Loose; bnT?: Loose; dvc?: Loose; glT?: Loose; late9?: Loose; lnk?: Loose; met?: Loose; onsd?: Loose; oob?: Loose; oslip?: Loose; pickPlan?: Loose; qb?: Loose; retU?: Loose; rough?: Loose; scr?: Loose; sneak?: Loose; spikeAt?: Loose; sq?: Loose; stf?: Loose; stq?: Loose; ta?: Loose; tipd?: Loose;
}
/* a man as the broadcast knows him */
interface Actor {
  big: number; ev: Loose[]; k: Loose[]; key: string; pl: Player; plId: number; slot: string; tm: number; tr: Float32Array;
  fn0?: Loose; hz9?: Loose; mt9?: Loose; n?: Loose; ph0?: Loose; sc9?: Loose; sf9?: Loose;
}
/* a finished play, ready to be shown */
/** a mark on the grass: when, x, y, which way it runs, kind, yards long, how dark. A piece of turf in the air: when, x, y, which way, how hard, how big, which colour */
type Mark = [number, number, number, number, number, number, number];
interface Scene {
  /** the marks it leaves on the grass and the turf it throws up; laid: the worn ground that already has them */
  tread?: { marks: Mark[]; clods: Mark[] };
  laid?: Loose;
  P0: number; Tgl: number; X: (u: number) => number; Y: (v: number) => number; act: Actor[]; ball: Loose[]; by: number; cap: number; bam: Bump[]; dir: number; dur: number; err: number; fwd: (t: number) => number; g: Game; inv: (r: number) => number; lead: number; of: Map<FieldMan|undefined, Actor>; ot: number; p: Play; pairs: Block<Actor>[]; play: LivePlay; rdur: number; rt: boolean; secs: number; sim: number; toGoal: number; z0: number; Ta: number;
  /* only there when the play has one */ Tc?: Loose; calls?: Loose; cast?: Loose; fgNet?: Loose; fx?: Loose; gotT?: Loose; kick?: Loose; kickTB?: Loose; krScore?: Loose; looseT?: Loose; mesh?: Loose; mv?: Loose; nearTk?: Loose; returnYards?: Loose; scoreA?: Loose; stk?: Loose; tee?: Loose; zw?: Loose;
  ap9?: Loose; as9?: Loose; brk?: Loose; ch9?: Loose; cv?: Loose; deadT?: Loose; dv0?: Loose; ev9?: Loose; fl9?: Loose; flE?: Loose; freeKick?: Loose; grd9?: Loose; hd9?: Loose; hero?: number | null; hold?: Loose; hop9?: Loose; kn0?: Loose; krLoss?: Loose; lf9?: Loose; looseAt?: Loose; mk9?: Loose; nos?: Loose; of9?: Loose; pat?: Loose; pj9?: Loose; pl9?: Loose; preFoul?: Loose; pt9?: Loose; pw9?: Loose; qk0?: Loose; recoveredAt?: Loose; ri0?: Loose; sc9?: Loose; sd9?: Loose; se9?: Loose; se9x?: Loose; sg0?: Loose; sh9?: Loose; shN?: Loose; sl0?: Loose; sl9?: Loose; st9?: Loose; tg?: Loose; tr9?: Loose; try9?: Loose; wh9?: Loose; wl0?: Loose; zm9?: Loose;
}
interface Spot { x: number; y: number; vx: number; vy: number; th: number; /* which way his head is turned */ lk?: number }
/* what is remembered about a man from one frame to the next */
interface Memory {
  bt: number; cs: number; cw: number; fo: number; gr: number; hd: number; kf: number; lf: number; ph: number; rg: number; roll: number; sm: Record<string, number>; sm0: number; sy: number;
  /* only there when the play has one */ b9?: Loose; bhd?: Loose; bk9?: Loose; bl?: Loose; cb?: Loose; cg?: Loose; ch?: Loose; ct?: Loose; fr?: Loose; fr9?: Loose; ga?: Loose; gk9?: Loose; gr9?: Loose; gs9?: Loose; gt9?: Loose; ha?: Loose; kb?: Loose; kd?: Loose; kl?: Loose; kt?: Loose; lay?: Loose; lk?: Loose; lm?: Loose; low?: Loose; md?: Loose; na?: Loose; nr?: Loose; oa?: Loose; on9?: Loose; pk?: Loose; pq?: Loose; qw?: Loose; sa?: Loose; sd?: Loose; sf?: Loose; sf9?: Loose; sq?: Loose; sq9?: Loose; sw?: Loose; und?: Loose; w9?: Loose; yv?: Loose; yw?: Loose;
  [more: string]: Loose;
}
/* his size and colours */
interface Look {
  big: number; hs: number; skin: string; slv: boolean;
  [more: string]: Loose;
}
/* a man in one drawn frame: o is his pose, J where that puts his joints, m what is remembered about him */
interface Drawn {
  J: Loose; L: Look; X: number; Y: number; a: Actor; has: boolean; lift: number; m: Memory; o: Loose; paint: boolean; q: Spot; th: number; v: number;
  /* only there when the play has one */ b9?: Loose; fold?: Loose; gf?: Loose; hb?: Loose; near?: Loose; on?: Loose; sf?: Loose; wk?: Loose;
}
/* one drawn frame */
interface Frame {
  B: Loose[]; K: Loose[]; P: Map<Actor|null|undefined, Spot>; S: Scene; bw: Loose; by0: number; ctr: Actor; ctx: CanvasRenderingContext2D; done: boolean; ds: number; dt: number; e9: number; now: number; out: Drawn[]; pre: boolean; px: (x: number) => number; py: (y: number) => number; s: number; sec: number; seg: Loose; thr: Loose;
  /* only there when the play has one */ ball?: Loose; bend?: Loose; bz?: Loose; car?: Loose; claspTargets?: Loose; e?: Loose; fly?: Loose; hold?: Loose; qb?: Loose; sc?: Loose;
}
/* a man while his pose is being put together */
interface Posing { a: Actor; o: Loose; q: Spot; L: Look; m: Memory; lift: number; v: number; fv: number; c: number; n: number; off: boolean; has: boolean; pr?: Loose; QH?: Loose; [more: string]: Loose }
/* a throw while it is worked out: t the receiver, r his route, cu and cv where he catches it */
interface Throw { t: FieldMan; r: Route; cu: number; cv: number; dp: string; scr: boolean; spc: number; P: Path; Tr: number; Ta: number; hv: number[]; run: number; away: boolean; how: string|null; end: number[]; z: number; h: number; soft: { soft: 1 }|null }
interface Route { kind: string; pts: number[][]; cu: number[]; settle: number }
/* a run while it is worked out */
interface RunPlan { uE: number; tag: string; side: number; wide: boolean; out: boolean; o9: number; hv: number; ot: Loose; edge(side: number): number }
/* what a rusher sees: Q the quarterback, d how far, w the way back out, left how long he has */
interface RushView { Q: number[]; d: number; left: number; w: number[]; free: boolean; far: number; arc: number }

/* where a man wants to go, and one tick of the play */
interface Want { du: number; dv: number }
interface Tick { over: boolean; road: Loose; box: number[] }
/* one picture of the field while it is painted: L what is being watched, sc the scene and S its play, on: it is running, t te bt sec: how far in, more: something still moves */
interface Picture { L: Loose; sc: Loose; S: Loose; on: boolean; now: number; dt: number; ctx: CanvasRenderingContext2D; W: number; H: number; dpr: number; t: number; te: number; bt: number; sec: number; acts: Loose[]; ball: Loose; more: boolean }
/* where the camera looks. op: the operator has it */
interface View { x: number; y: number; z: number; op?: boolean }
/* which piece of the field is on the screen: s pixels to a yard, px and py from yards to pixels */
interface Framing { s: number; sR: number; k: number; wide: number; left: number; top: number; px(x: number): number; py(y: number): number }

/* a run while his moves are laid on it: from start, when he has the ball, to end, when he is tackled. foes: the other team, tackler: who gets him. busy: is he in the middle of a move, odds: 0 to 1, always the same for the same run and question */
interface Run { S: Scene; W: LivePlay; c: Actor; start: number; end: number; from: number; to: number; foes: Actor[]; tackler: Actor|undefined; rate(k: string): number; quick: number; busy(a: number, b: number): boolean; odds(k: string|number): number }
/* a pile on a loose ball: z has it at r, from Tr until the pile is peeled apart at off. spots: where men have already stepped back to */
interface Pile { S: Scene; z: Actor; scoop: boolean; Tr: number; off: number; r: Spot; men: Actor[]; spots: number[][] }
/* bodies meeting each other or the ground: when, how hard (0 to 1), who, and into whom */
interface Bump { t: number; p: number; k: 'hit'|'wrap'|'land'|'dig'|'truck'; a: Actor; b?: Actor; at?: number[] }
/* one man while he is painted: where (X, Y, z), his scale S, the painter's pen and the joints, kit and look. P turns a joint into a point on the screen, H is his head, hr how big it is, tw how thick his shirt, W his limbs, lw the outline */
interface PaintedMan { ctx: CanvasRenderingContext2D; X: number; Y: number; z: number; c: number; n: number; S: number; th: number; J: Loose; K: Loose; L: Loose; P: (q: number[]) => number[]; lw: number; W: number; hr: number; tw: number; H: number[]; shirt: number[][] }
/* a defensive front: how wide the line is, where its men pin the blockers, the ends and the linebackers */
interface Front { wide: number; pin: number; e: number; lb: number }
/* a foul before the snap: who does what before it, and until when (T) */
interface Early { S: Scene; p: Play; d: number; kick: string|boolean; kind: string; at: Map<Actor, number[]>; paths: Map<Actor, (t: number) => number[]>; T: number; [more: string]: Loose }
/* the walk between two plays, and one man in it */
interface Walk { [more: string]: Loose }
interface Walker { [more: string]: Loose }
/* what the scoreboard knows while a play runs, and everything it shows */
interface BoardView { P: Play[]; p: Play|undefined; n: number; L: Live; plan: Loose[]; sides: Team[]; pend: Loose; half: boolean }
type Live = LiveView;
interface BoardFrame { g: Game; L: Live; P: Play[]; n: number; done: boolean; st: Loose; A: Team; H: Team; sides: Team[]; sc: number[]; isDTD: boolean; pend: Loose; scD: number[]; prevSc: number[]; pl: Loose[]; koFlag: boolean; half: boolean; goal: boolean; flagWait: boolean; dd: string; ballSide: number; pendingKick: number; boardEnd: number; kickBase: number; SC: string[] }
/* the weather while it is painted */
interface Sky { [more: string]: Loose }
type SkyPainter = (ctx: CanvasRenderingContext2D, W: number, H: number, now: number, sky: Sky) => void;
