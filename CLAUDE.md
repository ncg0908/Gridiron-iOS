# Gridiron Rush: notes for whoever works on this next

A football general-manager game in one file, `index.html`, plus `music/`. No build step, no server, no packages: open the file and it runs.
GitHub Pages serves `main`, so **a push to `main` is a release**. Pages takes a minute or two; phones may hold the old copy about ten.

## How the file is laid out
Styles first, then one script. Big sections start with `/* ===================== name`. Search for those; the map at the top of the script lists them in order.

- `G` is the league. It is the save. Anything put on `G` must survive `JSON.stringify` and be handled when an older save lacks it.
- `UI` is what is on screen. It is never saved.
- `render()` draws the page, `renderSheet()` the sheet on top.
- Buttons carry `data-act`, `data-v`, `data-k`. `act()` sends them to a handler listed with `registerActionGroup`. A new button needs a `case` **and** its name in that list. If it should work during a live game, the job offers or retirement, also add it to `COACH_LIVE_ACTIONS`, `JOB_ACTS`, `AWAY_ACTS` or `WRAP_ACTS`; otherwise it is a dead button there.
- `act(a,v,k,el)`: with a real element the press animation plays first and the action lands about half a second later. Tests should pass `null`.
- Phases of a year: `regular`, `playoffs`, `done`, `resign`, `fa`, `draft`, `final`, then `kickoff()`. Between jobs, `G.jobs` or `G.user<0`.
- The sim decides every play. The live field only draws that result: it may never change a yard, a score or a random number.
- Stories: each stores facts when filed (`fx`, `body`) and is drawn by `storySheet`. `LORE` adds history sections, `VZ` adds graphs. A story must use what was known the week it ran, never live ratings.
- `DESK` lists, for each kind of story, the writing passes in order: each gets the story and the version so far. Change how a story reads there. The Game of the Week is separate: `gotwStory` files the facts, `gotwCall` makes the pick, `gwWrite` writes it.
- There is one field engine, `FVS`: `scene` plays a snap, `stand` lines both teams up. `fvBuildScene` adds the huddle and the kick.
- Find a player with `playerBy(id)` and his box line with `boxRow(box,id)`. Wrap work that reads many rosters in `cached(fn)`, and never sign, cut or trade anyone inside it. `G.players` may be pushed to or replaced, not spliced.
- `softErr(place,error)` is for failures the game can carry on without. Check the console for them: they are real bugs.

## Do not break
- `.plab.generational{background:#7B2FE0;color:#FFFFFF}`. Class names are often built in code (`t-`, `pt-`, `w-`, `wx-`, `mq`, `qb`, `press-`, `gw-`), so "never mentioned" does not mean unused. This tag has been lost to cleanups before. Check it before every push.
- `.gc-n2` / `.gc-n3` turn the Weekly Awards card (`choiceCard` writes `gc-n${n}`). A cleanup once removed them and all three awards piled up on each other. After any CSS cleanup, compare the rules before and after, and look at every rule whose name the code finishes.
- Quarterback in the pocket: `pocket9` plans his one move (step up, slide, spin or weave) as a `glide`, a curve he eases into and out of. The idle sway in `setP` must stay off while a move or a scramble is under way, or the two add up and he looks jumpy. The rusher he beats normally stays on his feet and runs by; diving is rare, so the quarterback sells the move and not the defender.
- Retirement recap: `wrapSlides` builds the cards. Every card fills the phone (parts marked `grow` share the spare room), every trophy is shown, and an empty card is left out. Check it with one season, no playoffs, 11 titles and 22 titles, and retired while out of work. Club logos are 512px pictures, so none is drawn larger than about 230px there, and portraits sit on the bottom edge of their frame.
- A button drawn while you are out of work (`AWAY_ACTS`), choosing between job offers (`JOB_ACTS`) or retired (`WRAP_ACTS`) must be in that list, or it does nothing when tapped. Hide it or list it.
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
3. For live-field work, play the same games before and after with one seed: results must be identical.
4. Look at the screens you touched at phone size (402 by 874), and again in reduced motion.
5. A browser on a computer cannot show heat, sound or haptics on a real iPhone. Say so rather than guess.

## Style of the code
Compact, few comments, and a comment says why. No ticket numbers, version tags or notes about things that are gone: git has the history.
