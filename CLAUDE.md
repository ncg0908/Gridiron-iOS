# Gridiron Rush: notes for whoever works on this next

A football general-manager game in one file, `index.html`, plus `music/`. No build step, no server, no packages: open the file and it runs.
GitHub Pages serves `main`, so **a push to `main` is a release**. Pages takes a minute or two; phones may hold the old copy about ten.

## How the file is laid out
Styles first, then one script. Big sections start with `/* ===================== name`. Search for those; the map at the top of the script lists them in order.

- `G` is the league. It is the save. Anything put on `G` must survive `JSON.stringify` and be handled when an older save lacks it.
- `UI` is what is on screen. It is never saved.
- `render()` draws the page, `renderSheet()` the sheet on top.
- Buttons carry `data-act`, `data-v`, `data-k`. Every button has one entry in the `ACTIONS` table: `name:[kind, what it does, where else it works]`. The kind (`view`, `sheet`, `live`, `board`, `edit`, `exit`) decides how the screen redraws and whether it saves. `where` lists the places it must also work: `coach` (a live game you coach), `lottery`, `retired`, `away` (out of work), `jobs` (choosing an offer). An action that draws the screen itself returns `DONE`.
- `act(a,v,k,el)`: with a real element the press animation plays first and the action lands about half a second later. Tests should pass `null`.
- Phases of a year: `regular`, `playoffs`, `done`, `resign`, `fa`, `draft`, `final`, then `kickoff()`. Between jobs, `G.jobs` or `G.user<0`.
- The sim decides every play. The live field only draws that result: it may never change a yard, a score or a random number.
- Stories: each stores facts when filed (`fx`, `body`) and is drawn by `storySheet`. `LORE` adds history sections, `VZ` adds graphs. A story must use what was known the week it ran, never live ratings.
- `DESK` lists, for each kind of story, the writing passes in order: each gets the story and the version so far. Change how a story reads there. The Game of the Week is separate: `gotwStory` files the facts, `gotwCall` makes the pick, `gwWrite` writes it.
- There is one field engine, `FVS`: `scene` plays a snap, `stand` lines both teams up. `fvBuildScene` adds the huddle and the kick.
- Inside `FVS`: a play is tried in several versions and `search` keeps the first good one, or the best (`flaws` is the mark; lists like `EASIER` and `WIDER` hold what is tried). `whiff` is a missed tackle: `beatOdds` picks how the runner wins and `BEATS` has one entry per way. `chase` is a man after the ball: the first entry of `PURSUIT` that fits runs, then `spread` keeps men apart. `standAside` clears the view. Order of the sums matters: a rounding difference in the last place grows into a different play.
- A play is worked out by `runG`, a loop of named steps, 60 a second: each man thinks (`STEPS` by job, `RUSH` and `COVER` for the defence), then blocks, waits, tackles and gangs are settled, legs move, men are kept apart (`noOverlap` and the ones after it), and `settleMan` writes down where he is. The order of the steps is part of the result.
- `pose` turns what a man is doing (`Pose` in `types/game.d.ts`, amounts from 0 to 1, resting values in `STILL`) into joints. It lays one layer over another on a `Figure`: `STANCE`, `LEGS`, the torso, `ARMS`; the later layer has the last word. Ways to throw, moods and grips are tables: `THROW_LEGS`, `THROW_ARM`, `MOODS`, `GRIP`. A new move is a new layer or a new entry.
- `fvDraw` paints one picture: clock, where everybody is, the scoreboard, the camera (`fvAim`, `fvMoveCamera`, `fvFraming`), then turf, weather, men, ball, name plate, calls. The value passed along is a `Picture`.
- Special moments laid on a finished play (jukes, piles, layouts) are the lists `MOMENTS` and `TIDY`, run by `flair`. Routes are `ROUTES`, catches `CATCHES`, fronts `FRONTS`, fouls before the snap `EARLY`, pocket moves `POCKET`: a new one is a new entry.
- One man is painted by `draw`: `bodyParts` lists his pieces with their depth, `silhouette` goes under them, `PAINT` has a painter per kind of piece. What he looks at is `gaze`, then `eyes` turns head and chest.
- Between plays: `fvWalkPlan` works out who walks where, `walkFrame` and `standFrame` draw it. `fvSync` decides which play is shown next.
- The field is drawn to the league's own diagram. `TURF` holds every measurement in yards; `fieldPaint` draws the lines, hashes, numbers and pylons, `fvEdgeSheet` the ground beside the field (border, limit line, yellow rope, team area, chain boxes, benches). The ball is spotted on a hash mark (`TURF.hash`), the posts stand on the green just past the white border (`GP_U`; the owner wants them exactly there and in that shape), the nets lie on the ground layer (`fvNets`) and are drawn with the men only while a kick is in one, and `TALL` makes a man true to scale: 6'1" with helmet and cleats.
- Worn grass comes from what the men did: `fvTread` turns a play's own tracks into marks and flying turf (cuts, falls, line play, strides), `fvTreadUnseen` estimates it for a play nobody watched, `fvWear` keeps the worn ground, `fvTearing` adds the play being shown. None of it in snow, more of it in rain.
- The men on the field are one solid model (`KIT`, `M3`), drawn with WebGL 2 on a hidden canvas and copied onto the field canvas once a frame, under the name plates. `FVP.pose()` still decides every joint; `M3.solve()` bends the 33-joint skeleton to those joints, limits how fast a limb may turn (`steady`), and the depth buffer settles who is in front. `CLIP` holds the kit's own run, sprint and idle arm movement, which `pose` mixes in by stride. Colours per club come from `uniform` in FVP and follow the profile pictures (`jerseyTrim`). Without WebGL, or while a phone has taken the graphics chip away, `flatMan` and `flatBall` paint the older flat men, so keep both working.
- Men move at real football pace, in yards and seconds. `pace` (planned runs) and `runsOn` (everybody else) hold how hard a man can speed up, brake and cut: about 6, 8 and 9.5 yards a second each second. Counted from the centre's snap, a throw leaves at about 2.3 s and a back reaches the line at about 2.5 s. `strideLen` gives a little over four steps a second at full speed. `smoothTrack` carries extra weight for everybody away from the ball. A play nobody can finish on those legs is run again with `opt.legs` 1.3, then 1.7 (about 1 in 20). Do not raise these to make a play solve sooner: quick starts, stops and steps are what looked like an arcade game.
- A foot on the ground does not slide: `plantFeet` pins it to its spot after the pose is made and lets go when it lifts, or takes a quick step when he has moved too far from it. It only moves feet, never the man.
- Moves are drawn with the whole body. `Figure` has separate amounts for the hips (`hip`, `push`, `sway`, `turn`, `drop`), the spine (`lean`, `side`, `twist`), the head (`nod`) and the knees (`open`); `b.chest(x,y,z)` is a spot measured from the middle of his chest, whichever way it faces. Big moves (`JUKES`, `SPINS`, `LEAPS`, `TRUCK`, `CLIMBS`, `THROWS`) are tables of pictures with times that `key()` runs a smooth line through; a foot listed in `down` is pinned to the grass. `TRUNK` adds the hips and shoulders to everything else (running, blocking, hitting, falling, kicking, moods).
- The model is the Gridiron Rig Kit: 33 joints, in the order of its own list (`KIT.rest`). 21 and 22 are the toes, 23 the chest, 24 and 25 the collarbones, 26 to 31 index finger, fingertip and thumb (right, then left), 32 the neck. `solve()` works the extra ones out from the pose: the belly and neck bend half way, a collarbone follows its hand (`shrug`), and the heel comes up over the toes when the leg runs out or the knee gets too far ahead. `J.point` keeps an index finger straight, `J.grip` closes the hand, `J.palm` bends the wrist, `J.lock` holds the kicking foot stiff and pointed. A knee always bends ahead of its leg, so a raised leg bends upwards. Joint positions drive the skeleton, so a new mesh with the same joints in the same order can replace this one without touching a move.
- The mesh (`KIT`) is in seven runs of triangles: helmet, body, bare head, a woman, and her three heads of hair (`L.tail`: 1 ponytail, 2 bob, 3 bun); `runs()` picks the ones a person needs. Every triangle faces outwards and the far side is not drawn: a new mesh with triangles facing in will show holes. Anybody with `L.face` is drawn without a helmet, in his own clothes and narrower (`widthOf`), by `plainMan`, which adds pompoms or a camera as flat drawings. `together()` draws everybody in one pass; drawing people one by one costs a pass each, so halftime batches them and paints its crowd sheet once (`stamps`). Height is a scale per player (`hs`).
- The scoreboard shows only what the viewer has seen: `BOARD_STEPS` corrects the state one fact at a time, and `livePublishedFrame` hands the result (`BoardFrame`) to the board, the odds strip and the tabs. Weather is `FV_SKY`, the ground beside the field `fvPerimeter`.
- Penalties: `FOULS` has one entry per kind: what the card says, who it was on, about when, and how to find the moment the two men were really close.
- Find a player with `playerBy(id)` and his box line with `boxRow(box,id)`. Wrap work that reads many rosters in `cached(fn)`, and never sign, cut or trade anyone inside it. `G.players` may be pushed to or replaced, not spliced.
- `softErr(place,error)` is for failures the game can carry on without. Check the console for them: they are real bugs.

## Do not break
- `.plab.generational{background:#7B2FE0;color:#FFFFFF}`. Class names are often built in code (`t-`, `pt-`, `w-`, `wx-`, `mq`, `qb`, `press-`, `gw-`), so "never mentioned" does not mean unused. This tag has been lost to cleanups before. Check it before every push.
- `.gc-n2` / `.gc-n3` turn the Weekly Awards card (`choiceCard` writes `gc-n${n}`). A cleanup once removed them and all three awards piled up on each other. After any CSS cleanup, compare the rules before and after, and look at every rule whose name the code finishes.
- Quarterback in the pocket: `pocket9` plans his one move (step up, slide, spin or weave) as a `glide`, a curve he eases into and out of. The idle sway in `setP` must stay off while a move or a scramble is under way, or the two add up and he looks jumpy. The rusher he beats normally stays on his feet and runs by; diving is rare, so the quarterback sells the move and not the defender.
- Retirement recap: `wrapSlides` builds the cards. Every card fills the phone (parts marked `grow` share the spare room), every trophy is shown, and an empty card is left out. Check it with one season, no playoffs, 11 titles and 22 titles, and retired while out of work. Club logos are 512px pictures, so none is drawn larger than about 230px there, and portraits sit on the bottom edge of their frame.
- A button drawn while you are out of work, choosing between job offers or retired must name that place (`away`, `jobs`, `retired`) in its `ACTIONS` entry, or it does nothing when tapped. Hide it or list it.
- Old-save repair (`careerMigrate`, `dropShop` and friends). It looks dead in a new league; players' saves need it.
- The Las Vegas code is `LVH` inside and `LVN` on screen, on purpose.
- Refreshing halfway through a coached game goes back to before kickoff, on purpose.
- Removing or adding a `Math.random()` call changes every result after it.

## Decisions already made
- No ragdolls, no crowd or stands in the bowl shows, broadcast camera distance.
- Slow motion only for spectacular catches, interceptions and hurdles. Screen shake only for big hits, trucks and sacks.
- No shop, coins, packs or boosts. GM skill points stay.
- No new gold except Pittsburgh, Las Vegas and honors night. No degrees in weather text.
- Game of the Week art is always daytime and in colour.
- Stories: plain words, a surname before "he", every section with a picture, a face with a named player, the club's colour and never plain gray, no drop-downs, no links on scores. Dates read "Week N of YYYY". No row of W's for a team that won them all. GFL Pulse is about teams, not awards.
- Gem and bust tags appear on the draft board only when spotted; the true tag shows after the pick.
- Players are invented names. Do not add real people's names.
- Anything drastic (removing a feature, lowering visual quality) is asked about first.

## Checking a change
1. `node tests/season-check.js 1 60` (needs Playwright and Chromium). It plays seasons for 60 seconds and checks rosters, caps, contracts, picks, scores against box scores, opens every story, and prints any crash or soft error. Use several seeds.
2. For a rewrite, play the same seeded league with the old and new file and compare the whole save and every story's HTML. Mask `blob:` addresses, which are random.
3. For live-field work that should not change what is seen: `node tests/field-check.js old.html new.html 1 25`. It compares every man's path and every canvas call, and must say `different 0`. Comparing scores alone proves nothing about the field.
4. Look at the screens you touched at phone size (402 by 874), and again in reduced motion.
5. A browser on a computer cannot show heat, sound or haptics on a real iPhone. Say so rather than guess.

6. `node tests/code-check.js` (needs `npm i -g typescript eslint`, takes about 35 seconds). It type-checks the script in strict mode against `types/game.d.ts` and lints it. `tests/code-budget.json` holds the totals for the whole file: type errors, excess (how far functions are over the limit of 15, added up), branches, and KB of code without its notes. **They may only go down.** (Raised once, for a new feature: the solid player models.) After a clean-up run it with `--lower`. Sections in its `STRICT` list must have no finding at all; when you rewrite a section, add it.

## Style of the code
- One table or one function per idea. No wrapper with a single use, no option nobody passes, no guard for something that always exists, no two names for one thing.
- A value with several shapes is a discriminated union in `types/game.d.ts` (`SheetKind` for sheets, for example), told apart by its tag, never by guessing from which fields exist.
- New functions: complexity 15 at most, three levels deep at most, every parameter typed. No `any` in a strict section.
- "Did not run in my test" is not "cannot run". Many stories and plays come up once in several seasons. Delete a branch only when you can show it is unreachable, then compare builds.
Compact, few comments, and a comment says why. No ticket numbers, version tags or notes about things that are gone: git has the history.
