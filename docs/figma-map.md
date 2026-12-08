# RATEM Figma file map

File key `7p8quVPUOpKhAd1RPp0EOV`. Snapshot taken 14 Nov 2026 by reading every page.
Node IDs change when a frame is recaptured and replaced, so find frames by name if an ID here no longer resolves.

Labels (1 Dec): every frame label on New Phase 1 and New Phase 2 is a short design-only title plus one or two short sentences, with no names, dates, ticket refs or history. 128 Phase 2 labels were rewritten in sections 05, 08, 09 and 10. Label text quoted further down this file may be the older wording. The end-note description `221:14341` moved from 09 back under its title in 10, at (8100, 3356).

| Page | ID | What it holds |
|---|---|---|
| New Phase 2 | `20:13555` | Current redesign work: 11 numbered sections (00–10). The source of truth. |
| Phase 2 | `0:1` | TechAhead's original Phase 2 designs (176 top-level items). Reference only. Grey rectangles hide retired frames. |
| Phase 1 | `4:39482` | The shipped Phase 1 app screens (onboarding, home, Club Hub, journal, profile, settings). |
| New Phase 1 | `1591:7384` | 30 Nov 2026: Phase 1 rebuilt in the one app style (74 screens in 10 sections, 00–09). Club Hub and My Journal stay on New Phase 2. |

## New Phase 1 (`1591:7384`)

Every frame is `P1 / Area / Screen / Mobile / v1.0`, 390 wide, with a label above it. Built directly with use_figma (the HTML capture tool wasn't available), so the screens use real instances of the RATEM components.

| Section | ID | Contents |
|---|---|---|
| 00 · Start here | `1645:17910` | Board `1668:20624`: mandate, sources, rules applied, colour key, index |
| 01 · Workflow & user flows | `1645:17911` | Board `1668:20691`: flows A–G |
| 02 · Components | `1645:17912` | See the component table below |
| 03 · Onboarding & account | `1645:17913` | 17 screens |
| 04 · Home & rating | `1645:17914` | 11 screens |
| 05 · Match & fans | `1645:17915` | 14 screens |
| 06 · Search & social | `1645:17916` | 9 screens |
| 07 · Profile & settings | `1645:17917` | 19 screens |
| 08 · Notifications & system | `1645:17918` | 4 screens |
| 09 · QA, handoff & open questions | `1645:17919` | Board `1668:20913` |

New components (section 02):
- Icon `1645:18161`: 53 variants, Name=…, including the brand-google / apple / facebook / x marks.
- Button · Large `1646:13581`: Primary, Primary disabled, Secondary, Danger, Ghost.
- Text field `1646:13633`, Checkbox row `1646:13644`, Toggle `1646:13649`, Choice row `1646:13659`.
- Icon button `1648:17929` (M 40, S 32) and Page bar `1648:17943`.
- Settings row `1648:17969` (Default, Danger) and Code cell `1648:17980`.
- Search field `1648:18001`, Avatar `1648:18011` (S, M, L), Chip `1648:18018` and Social sign-in `1648:18038`.
- Fan take `1649:18131`, with Tag = None, Most similar, Biggest disagreement or Following.
- Badge medal `1649:18172`: Rookie, Regular, Committed, Supporter, Die Hard.
- Sheet header `1649:18185`, Section title `1649:18194` and Stat tile `1649:18200`.
- Palette (1 Dec): every colour on New Phase 1 is now one New Phase 2 already uses. The avatar gradient is brand blue, the warmth is gold rather than orange, the medals use Phase 2's podium tones, and the danger button uses the coral and red set. The only exceptions are third-party marks and the original logo.
- Edit profile button `1813:21735` (1 Dec): a 36-tall glass pill with a pencil, the same build as the Follow button's Following state. Used on My profile and the Log out backdrop in place of the wide Secondary button.
- Profile header stat tiles (1 Dec, on My profile, both fan profiles and their three sheet backdrops): Rated · matches, Streak · in a row, Followers. All three share one height with the numbers on one line, on navy glass (4,12,48 at 58%, 12 px background blur).
- Bottom bar `1566:17452` gained `Open tab=Home` (`1649:18201`).
- RATEM mark `1688:20664` (30 Nov) is the original Phase 1 logo mark, copied vector for vector from the Phase 1 library "Logo" (remote, key `0241fb19…`): #E8E8E8 R + star with the navy #122172 swoosh.
- RATEM logo `1688:20686` has two variants: Lockup `1688:20665` and Lockup + tagline `1688:20675`. The wordmark is "ATEM" in Inter Black Italic.
- Where the logo is used:
  - Splash (Lockup + tagline, ×1.25, blue glow).
  - About & legal (Lockup ×0.85).
  - Share preview watermark (18 tall).
  - Create account, Log in and Log in · wrong password headers (28 tall, top right).

Screens:
- 03: Launch / Splash `1651:18028`; Onboarding 1–5 `1651:18060`, `1651:18147`, `1651:18201`, `1651:18255`, `1651:18325`; Create account `1654:13786`; Log in `1654:13918`; Log in · wrong password `1654:14033`; Verify email `1654:14152`; About you `1654:14220`; Profile photo (sheet) `1654:14324`; Pick your club `1655:14041`; Confirm club (sheet) `1655:14155`; Forgot password `1655:14257`; Reset code `1655:14317`; New password `1655:14375`.
- 04: Home · rating open `1656:14194`; First match · coach mark `1656:14621`; Following `1656:14869`; After rating `1658:14700`; Filter matches (sheet) `1660:14881`; Top-rated tie (sheet) `1660:15100`; Rate the match `1660:15372`; First-time guide `1660:16064`; How rating works (sheet) `1661:15691`; Check & submit (sheet) `1661:15921`; Ratings saved (sheet) `1661:16211`.
- 05: Match · You vs Fans `1662:16618`; Line-up unavailable `1662:17308`; What fans think, in four states: rated `1662:17387`, before you rate `1662:17749`, you didn’t rate `1662:17806`, first to rate `1662:17944`. Sheets: You vs a fan `1663:17231`, Fan take actions `1663:17351`, Report a take `1663:17493`, Your take actions `1663:17592`, Edit `1663:17862`, Delete `1663:18085`, Share `1663:18308`, Reactions `1663:18562`.
- 06: Search · recent `1664:19360`, results `1664:19467`, no results `1664:19555`; Fan profile · same club `1664:19593`; Fan profile · other club, private `1664:19801`; Club profile · another club `1664:19944`; Followers & following `1664:20160`; Profile actions (sheet) `1664:20261`; Report a fan (sheet) `1664:20441`.
- 07: My profile `1665:19895`; Profile details `1665:20119`; Edit profile `1665:20183`; Badges `1665:20294`; Notifications `1665:20407`; Privacy & visibility `1665:20470`; About & legal `1665:20540`; Legal document `1665:20604`; Log out (sheet) `1665:20649`; Account & security `1666:20275`; Devices `1666:20373`; Change password `1666:20433`; Blocked fans `1666:20532`; Export your data `1666:20560`; Export requested `1666:20629`; Delete account · reason `1666:20662`; Delete account · confirm `1666:20732`; Help & support `1666:20823`; Contact us `1666:20887`.
- 08: Notifications `1667:20541`; Notifications · empty `1667:20634`; Offline `1667:20658`; Home loading (skeleton) `1667:20703`.

Headers:
- Home uses a clone of the Club Hub header with the fan's avatar and `floodlight.jpg`.
- Club profile (another club) is the Club Hub header with the Rapid Wien crest.

Photos (30 Nov pm), one per page purpose, logged in `public/photos/CREDITS.md`:
- Each sits in a `photo / …` layer under an `overlay (…)` gradient. The beam art stays on top at 30–35%.
- Splash `1651:18028` = option A, `splash-player-celebration.jpg` (CROP [[0.505,0,0.368],[0,0.82,0]]). The options sit in a new row of section 03 at y 2400: option B, fans with flares `1743:21299` (`splash-fans-flares.jpg`), and option C, the corner kick `1743:21332` (`splash-corner-kick.jpg`), each with a label. All three share a grade layer (COLOR navy, 6%), an overlay deep at the top and bottom, a vignette and a tight logo halo. Once the user picks one, delete the other two.
- Onboarding 1–5, full screen 390 × 844, each CROPped to its subject: `onboarding-goal-night`, `onboarding-net-dusk`, `onboarding-lone-fan`, `onboarding-worn-ball`, `onboarding-pitch-above`.
  - The fade is 62% at the top (keeps Skip and the step counter readable), 30–45% through the art, and 84–97% from the copy down.
- Create account: `account-net-bokeh`, full screen.
- Log in, plus the wrong-password state: `account-lights-sky`, full screen. The fade goes solid (84%+) from the form down.
- My profile and the log-out backdrop: `profile-floodlight-rays` (CROP, lamp top-right, exposure +0.3). The beam art is hidden. Replaced the blue-seats photo on 30 Nov.
- Fan profiles and their two sheet backdrops: `fan-profile-floodlight-beam` (CROP, tower top-right). The beam art is hidden. Replaced the rows-of-seats photo on 30 Nov.
- Match header on both match screens and the 5 sheet backdrops: `match-stadium-night`.

Client feedback (30 Nov pm):
- Main screens first. Home and rating get more warmth, like the Club Hub redesign.
- A new fan's first match runs 48 hours from sign-up.
- Rating gets a List / Pitch view.
- Report: `docs/updates/Nov 30-5.pdf`.

Home (4 frames):
- amber "Matchday light" in the header;
- the flame streak chip;
- "Matchday strip (warmth)";
- "Fans rating now (live)" under the Rate card;
- "Your season so far (warm)", which replaces the season teaser.

Home built around you, D-41/42/43 (RAT-116/117/118, 1 Dec), section 04 `1645:17914`, now 8278 tall:
- Rating open `1656:14194` and After rating `1658:14700` are rebuilt.
  - The Matchday strip is gone, and the first tab reads "You".
  - Content is three "Job · …" frames, each starting with the Section title instance:
    - Rate next: the Rate card plus fans now, or "Just rated (your numbers + fans live)" `1908:21799`;
    - Your record: the season card, "Your latest ratings" with 3 rows, and the "All N ratings in My Journal" link;
    - RATEM noticed: "Discoveries", three cards with a coloured left edge.
  - The all-fixtures "Your matches" list is removed.
- Season card: the headline reads "You've picked Salah as MOTM 7 times" (no sub line). The third tile is detached as "Stat tile · Highest rated", Salah 8.4 (`1907:21778` on Rating open).
- State row at y 6060 (labels above):
  - new `1910:21415`, new-none `1910:21688`, first `1910:21967`, early `1910:22186`;
  - closing `1910:22442`, waiting `1910:22694`, caught-up `1910:22955`.
  - Built with starter / progress / state cards: dashed tiles and pips 0–5.
- The Filter matches and Top-rated tie sheets still show the old Home behind them. Both opened from the old match list.
- Prototype: `/home?state=new|new-none|first|early|closing|waiting|caught-up` (`&coach=off` hides the first-match coach), plus `/home?rated=1`. Report `Dec 1-7.pdf`.

Home match cards, D-46 (RAT-121, 1 Dec), applied across Phase 1 and Phase 2:
- The component set "Home match card" `1921:22502` sits in section 04 (x 90, y 8420). It is built from the Rate page's Matchday card and has 10 State variants:
  - Open `1921:21963`, Open · last hours `1921:22019`, Live `1921:22072`, Upcoming (24h) `1921:22124`, Result pending `1921:22176`, Rated `1921:22241`;
  - Final · close to fans `1921:22445` (Arsenal 6 of 11), Final · mixed `1921:22309` (Inter 4 of 11), Final · different view `1921:22377` (Chelsea 3 of 11);
  - Missed `1921:22501`.
- Every Home frame's first section is now "Job · Match cards (two at most)": Section title plus 0–2 instances.
- Scenario row at y 9760: two open `1922:24280`, open + upcoming `1922:24601`, live + upcoming `1922:24917`, rated + final `1922:25232`, none `1922:25608`.
- Phase 2:
  - The Match card component `27:13802`: "Status=Full time" is renamed "Status=Rated · final" (green badge plus an "Agreement:margin" marker under the picks), and "Rated · live" shows a Rated badge.
  - The hand-built rated cards `1267:15795`, `1267:15877`, `636:14666`, `896:13711` and `896:13802` got the same treatment.
  - 18 final My Journal cards got the marker under "Ratings band:margin".
- Phase 1: match page and fans sheet pills read "Rated" (green badge) and "Fans final in 23h 15m".
- Agreement counts come from each match's line-up; the cut-offs (half / 30%) are placeholders. Prototype: `components/MatchState.tsx`, `/home?cards=two-open|open-upcoming|live-upcoming|recent|rated|none`. Report `Dec 1-9.pdf`.

7 Dec · D-53 follow-up, in the RATEM TEAM file `PhKqWGFPeeAB8Smq7Bx6e2`, page Phase 1 `0:1`:
- **Prototype flows** (the first on this page). There are 16 links and two starting points.
  - "Rated match on Home · lifecycle" starts at `8:34598`. Tapping each frame's Home match card goes to the next state, up to Final `8:34638`.
  - "Following · compare ratings" starts at `8:29502`:
    - Sam's Compare ratings → list `8:34796`. Tom → too few `8:35209`. Marco → private `8:35224`.
    - The List and Pitch tabs swap between `8:34796` and `8:35042`.
    - Back on every Compare frame → Following.
- **Section 09** `8:38860`:
  - 3 handoff bullets (`61:16140`–`61:16142`) and 4 open questions (`61:16143`–`61:16146`).
  - The section is now 1656 tall.
- Report `Dec 7-2.pdf`: the status icons now on the rated card, the Figma flows and notes, and the done / needs-a-yes list.

4 Dec · Home rated match, RATEM noticed, Following compare (D-53, RAT-143). Section 04 is now 22600 tall:
- **Rated card stays on Home.** The order inside the two-card cap is: open > your latest rated match > live > upcoming > other.
  - The rated card is replaced when you rate a newer match, or when a newer window closes unrated.
  - If two matches are open, both slots go to rating.
- **Home match card** `1921:22502` gained four variants: Rated · just rated `2290:25681`, Rated · window closed `2290:25764`, Open · draft `2290:25846` and Final · no line-up `2290:25900`.
- **Match actions** `2289:25656` (y 15704) holds the two tiles, Match insights and Compare line-ups. Variants: Ready `2289:25579`, Waiting `2289:25601`, Counting `2289:25619`, No line-up `2289:25637`.
- **Lifecycle row** (y 16444 / 17864): open `2292:25834`, draft `2292:26071`, just rated `2292:26312`, window open `2292:26632`, closed · fans pending `2292:26870`, final `2292:27183`, next match opens `2292:27508`, two open `2292:27838`, no line-up `2292:28133`, closed unrated `2292:28455`.
- **RATEM noticed** `2294:27323`: Mixed `2294:27209`, Distinctive only `2294:27241`, Stale `2294:27264`, None `2294:27296`, Loading `2294:27319`.
  - Cards are tagged New or Changed and have a coloured left edge.
  - Every Home frame's old "Discoveries" is now an instance: Mixed on After rating and Rated + final, Distinctive only on the others.
  - State row (y 19094): `2294:27605`, `2294:27649`, `2294:27693`, `2294:27737`, `2294:27781`.
- **Peer take** `2298:27508` (section 02, under Fan take) is one followed fan on one match. Violet means that one person.
  - States: Both rated `2298:27509` (agreement block + Compare ratings), Too few shared `2298:27649`, They only `2298:27688`, Private `2298:27727`, Hidden `2298:27767`, Error `2298:27807`.
  - Its text properties are the same as Fan take's.
- **Following** `1656:14869` now shows Sam (both), Lena (both), Tom (too few) and Marco (private) on Inter, plus a Hartberg group with Sam (they only). Fan takes are replaced with Peer take instances.
- **Compare ratings row** (y 19873): list `2303:27570`, pitch `2304:27836`, too few shared `2304:28672`, private `2304:29177`, loading `2304:29682`, error `2304:30179`.
  - The pitch is a copy of the Edit ratings pitch holder, with two pills per player and a bench.
- **Prototype review links:**
  - `/home?life=open|draft|just|rated|closed|final|next|two-open|no-lineup|missed`
  - `/home?noticed=mixed|new|changed|distinctive|none|loading|stale|gone`
  - `/home?tab=following&peers=error|hidden|loading`
  - `/compare?with=sam|lena|tom|marco&m=rated&view=pitch&state=loading|error`
- **Code:** `components/p1/Peer.tsx`, `app/compare/page.tsx`. Report `Dec 4-4.pdf`.

4 Dec · Match card status styles: Open, Rated, Missed (D-54, RAT-144). Section 04 is now 26284 tall:
- **The words are shared by Home and Club Hub.**
  - Rating open has a star; Rated and Rated · final have a tick; Missed has a minus.
  - Missed only shows once your window has closed without a rating and you could rate it.
  - Full time · not rated is only for signed-out or joined-later views. Live, Today and Result pending are never Missed.
  - My Journal stays rated-only.
- **Status badge** `23:13590` (Phase 2, section 04) gained two tones, Rated `2317:39062` (green, check icon) and Missed `2317:39067` (grey, minus-circle), and Open now has a star icon. The row caption `23:13573` lists the full set of words.
- **Club Hub Match card** `27:13802`:
  - New variant Status=Missed `2317:39077`.
  - Rated · final and Rated · live now use the Rated tone.
  - The two P1 "Your matches" backdrop cards (`1660:15210`, `1660:14991`) were switched from Full time · not rated to Missed.
- **Home match card:** the Missed variant `1921:22501` badge now reads Missed.
- **Components keep today's look** with the new words until a style is picked.
- **Candidate band in Phase 1, section 04:** `2319:30018` "Match card status · styles" at y 21660.
  - Rows: Now, A edge, B border (recommended), C lower glow, D blend. Columns: Open, Rated · fans pending, Rated · final, Missed. The A–D looks are instance overrides (strokes, inner shadows, extra fills).
  - A transition column holds four Just rated instances: 0 s, 0.4 s, 1 s, reduced motion.
  - The tokens and rules board is `2319:29961`.
  - Under the transition column: "P1 / Rate / Check & submit · send failed (sheet)" `2336:56781`, with label `2336:56778`. It shows the error line (`2336:57389`, alert icon) and the button reading Try again. Nothing is saved and Home doesn't change.
- **Long team names wrap and are never cut with "…".** This matches the prototype's `.fixture .team-name`.
  - Changed on all 14 name texts in Club Hub Match card `27:13802` (maxLines off), so every instance follows.
  - Also changed on the copied cards `1605:17770`/`17775` (section 06) and `896:13645`/`13649` (section 10).
  - At 390 today's names still fit on one line, so no layout moved.
- **Club Hub band in Phase 2, section 06:** `2321:39128` "Match card status · styles", under the States grid. Section 06 is now 2398 × 5639.
  - Columns: Rating open, Rated, Rated · final, Missed, Result pending.
- **Tokens (B):**
  - rated line #03C86C 85% at 1.5 px inside;
  - missed line white 32% at 1.5 px, dashed 6/4, plus a veil of #0E142C at 34% (competition art at 40%);
  - open ring #FFC23D 35%, unchanged;
  - arrive animation 0.7 s from the amber ring, with none under reduced motion.
- **Prototype:**
  - `components/StatusStyle.tsx`: the `?status=base|a|b|c|d` setting; the default stays base.
  - `components/StatusBoard.tsx` (the `/match-states` board);
  - CSS in `app/globals.css`, in the D-54 block;
  - `MatchState.tsx` now has the missed and played states.
- **Review links:**
  - `/match-states?status=b`
  - `/club-hub?status=b` (Hartberg is the missed fixture)
  - `/home?life=missed&status=b`
  - `/home?rated=1&arrive=1&status=b`
  - `/rate?rate=full&sheet=review&submit=fail`
- Report `Dec 4-5.pdf`.

Rating:
- Every rate frame (screen, guide, sheet backdrops) has a "Matchday card (warmth)" instead of the plain match strip, and a "View row · List / Pitch" toggle.
- New: "Rate the match · pitch view" `1704:20742` and "Rate on the pitch · player sheet" `1704:21766`.
- Rules sheet rule 4 adds the sign-up rule.

Start here has a "Client priorities · 30 Nov" note. The first-match question in QA is resolved.

Prototype (30 Nov, main screens; the secondary screens are Figma only for now):
- `/home`. Review links: `?first=1`, `?tab=following`, `?rated=1`, `?loading=1`.
- `/rate`. Review links: `?view=pitch`, `?guide=1`, `?rate=fresh|full`, `?sheet=rules|review|saved`.
- `/match` (`?tab=lineup|takes`, `?lineup=none`) and `/fans` (`?state=gate|closed|first`).
- Code is in `components/p1/` and `app/phase1.css`. The bottom bar's Home tab is now a real link.

## New Phase 2 (`20:13555`)

| Section | ID | Contents |
|---|---|---|
| 00 · Start here | `22:13607` | Start here board `32:13955` |
| 01 · Workflow & user flows | `22:13608` | Board `32:14032` |
| 02 · Audit & information architecture | `22:13609` | Board `32:14174` |
| 03 · Foundations | `22:13610` | Board `33:13955` |
| 04 · Components | `22:13611` | Components board `23:13555` (Match card set `27:13802`, RATEM kit `23:13641`, Rating pill `23:13626`, Fans pending pill `61:14314`). Match card quick picks, 16 Nov: rated variants show You (green) above Fans (yellow), Full time `616:14635`, Rated · live `616:14607`; Full time · not rated shows fans only `616:14663`. |
| 05 · Screens (mobile 390) | `22:13612` | Club Hub screens, see below |
| 06 · States & edge cases | `22:13613` | States board `31:13889` |
| 07 · QA, handoff & open questions | `22:13614` | Board `33:14181` (open questions `33:14259`) |
| 08 · My Journal (mobile 390) | `151:14334` | My Journal screens, see below |
| 09 · My Journal · Premium (later) | `358:14334` | Premium previews and backlog |
| 10 · Post-match insights (mobile 390) | `398:14334` | Everything after a match in one flow with lines: ways in, your match story, the fans' view, the fans' story (23 Nov; was Fan Match Insights). Rows read left to right, like a page, since 30 Nov |

### 05 · Screens (Club Hub)

**4 Dec · No method notes under cards (Season MOTM Race, Who's Up).** Report: `Dec 4-3.pdf`.
- Season MOTM Race was already right in Figma: the ⓘ is in the header and there is no note under the standings, only the ▲▼ key. That covers 05 `29:13809` and the 05b header frames `1519:16614` / `16779` / `16949` / `17145` / `17310`. The staging build is behind the design.
- New open-sheet example next to the race screen `29:13784`: sheet `2273:39055` at (660, 188), label `2273:39077`, note `2273:39078`.
- Who's Up, Who's Down: the inline "ⓘ Each player's average…" text is removed, and a Card info · ⓘ instance (`1938:25735`) now sits in each header row next to the All pill (counterAxisAlign MIN). That's 15 frames:
  - 05: `1552:17234`, `1552:17320`, `1552:17368`, `1552:17416`, `1552:17537`, `1552:17658`, `1552:17778`, `1552:17893`, `1552:18008`, `1748:17910`, `1748:18091`, `1748:18387`, `1748:18574`.
  - 06: `1605:17829`, `1605:18249`.
- Open-sheet example: sheet `2273:39031` at (3780, 6405), label `2273:39053`, note `2273:39054`. Both examples are instances of "Sheet · How this works" `2229:27192`.
- Rule: if a card has a method, it goes behind the header ⓘ. Nothing under the card except a key for marks shown on it. A card with no method has no ⓘ.

**2 Dec · Club Hub bottom sheets, Insights tab endings, pill and ⓘ height.** Report: `Dec 2-1.pdf`.
- New band at the bottom of 05 (the section is now 14300 tall). Label `1975:26900` at (180, 12990), captions `1975:26903` to `1975:26906`. Frames are at y 13160, 470 apart:
  - Fans' ratings · All players `1973:27060`: sheet `1973:27063`, copied from the Journal sheet.
    - The manager row is fixed at the top, tinted and lined up.
    - Players have yellow fan MOTM award pills with a "Cup · fan" vector.
    - Fans' rating only; no Close button.
  - Fans' top rated `1973:27466` and Fans' lowest rated `1973:27778`: three "Sheet pick" rows each, with kits at 0.8.
  - Match rating history · Dates `1975:26471`:
    - chips All / Bundesliga / Champions League;
    - a "Calendar · March 2026" card with an electric outline and glow, filled navy so only the edge glows;
    - "Actions · same height" with two 48-tall buttons: Clear all, and Show 8 matches.
  - Each frame has "Club Hub behind (blurred)", an image of the Club Hub top (hash `7cb545e7…`) with a 6 layer blur, plus a black 50% scrim. The sheet sits at the bottom with 16 top corners.
- The five Insights frames (`29:13784`, `29:13916`, `30:13850`, `30:13973`, `30:14063`) each end with "Pager + next tab" (`1966:26359`, `1966:26386`, `1966:26413`, `1966:26440`, `1966:26467`, copied from the Journal's) and a Bottom bar instance (Club Hub open), flush with the bottom: `1966:26369`, `1966:26396`, `1966:26423`, `1966:26450`, `1966:26477`. The panels' 132 bottom padding was room for the bar.
- The "Card info · ⓘ" variants are now 32×32. The 28 filter pills next to one are 32 tall, as is the "Player filter" main `23:13654`.
- Prototype review links: `/club-hub?sheet=all|top|lowest` and `/club-hub?filter=dates`.

**2 Dec, later · the same fixes across Phase 1 and Phase 2.** Report: `Dec 2-2.pdf`.
- **One sheet style.** Every Phase 2 sheet now has the Phase 1 sheet look:
  - blue gradient #13308f → #0a1a5c, 28 top corners (0 on the full-height Journal sheet);
  - a 40×5 handle at 25% white;
  - the title in Barlow Condensed Bold 26 and the subtitle in Inter 12 #9fb0e0;
  - a 40 round glass X;
  - inner navy strips cleared.
  - Panels: `1973:27063`, `1973:27469`, `1973:27781`, `1975:26474`, `379:781`, `241:781`, `559:14589`, `1283:16575` and `472:989`.
  - The Dates sheet's buttons are 52 tall at radius 14 (a glass secondary, and a blue gradient primary with a glow). Its chips are 34 tall, glass or white.
  - The Club Hub sheet scrims are navy at 64%.
- **Bottom bar on every screen.**
  - Phase 1: 22 browsing screens got a "Bottom bar" instance (`1649:18201` Home open; Club profile uses `1566:17418` Club Hub). Frames shorter than 844 now fill 844. The screens are Search ×3, the fan and club profiles, followers, My profile and its settings, and Notifications ×2.
  - Left without a bar, as in the prototype: onboarding and auth, Rate, Match, Fans' takes, and forms with a bottom CTA.
  - Phase 2: the bars in the five Club Hub header viewports (`1752:*`) moved into view at y 734. The Journal homes (378, 380, 386), the rated-match drill-downs (454, 462, 461, 463) and You vs Fans (361, 359) now have their bar flush with the bottom.
- **Equal heights.**
  - Phase 1 "Fan stats" pills: all 34, with the Rookie medal scaled down, across the 14 Home frames and the 2 sheets over Home.
  - "Numbers" tiles on What fans think: all 63, with the shorter tile set to FILL.

**2 Dec, evening · player list, 16 side margins, one match card.** Report: `Dec 2-3.pdf`.
- **Player list, open.** New frame `2027:26471` in 08 at x3906 y20312, next to Goal Contributions `1042:15581`: the All pill flipped open, and panel "Player list · open" `2027:26522` (286 wide, gradient #13308f → #0a1a5c, radius 18). It has a "Show this card for" head, All players (selected, tick), kit rows (RATEM kit M, 30) with the full name in Inter Semi Bold 14 and the count in Inter 11.5, and a footnote. Prototype: `PlayerFilter` in `components/ui.tsx` (options take `no` and `keeper`).
- **16 side margins everywhere in Phase 2.** The flow screens in 08 (25 `Card` padders) and the Club Hub "By position, card 2 of 2" `1496:16551` went from 10 to 16. The cards were reflowed: wider-than-parent items became FILL, single-column grids FLEX, and the widest fixed column was shrunk. The leftover 370 swipe cards in `455:798`, `470:798` and `471:798` are now 358, with the tracks re-scrolled.
- **Repairs after the narrower cards (page-wide):**
  - Wrapped text grows its grid row instead of overlapping (Paragraph/Small/Text frames, rows HUG).
  - Rating Range extremes are stacked full width (`456:950`, `458:951`, `1866:21241`).
  - Takeaway grids hug.
  - Position tables have the name column FLEX and numbers at 52.
  - MOTM Split and Big Calls match rows: the match cell is FLEX, names on one line, rows 48, and the chevron 14 from the right.
  - "Latest 5 matches" is on one line.
  - Paired tiles flex.
  - Split bars are scaled to fit.
  - The Journal home rail tiles are back to 148 (`378/380/386`).
  - "You agreed with the fans…" is one wrapping text with the coloured gap inline.
  - Bottom bars are flush again.
- **Labels centred over values** (later the same evening; report `Dec 2-4.pdf`). A small label over a big number is centred on the whole number, sign included, measured by ink bounds. 40 Phase 2 pairs and 4 Phase 1 pairs were fixed. The cause was the number sitting left (cax MIN) in a captured fixed-width "Bold Text" box. The boxes now centre and the texts are centre-aligned. Left-aligned tiles (Highest/Lowest, the You/Fans tiles on match cards) stay left.
- **Phase 2 check after that** (report `Dec 2-5.pdf`):
  - **Paired tiles.** Grow weights 1 vs ~130 had collapsed one tile in 7 rows (Manager vs Team ×3, the Manager You vs Fans pair ×2, MotmStandout ×2). Each tile is now grow 1 with a FLEX column. Never set `gridChildHorizontalAlign` on a tile: it shrinks it to its content.
  - **Swipe tracks** are sized to the card on screen, with the SwipeSet rows HUG, so the footer sits 10 below.
  - **Where You Differ sheet** `464:1483` now has the shared sheet style.
  - **Match tables:** the name cell is FLEX, names stay on one line, and cells are centred. The just-rated MOTM Split uses columns 90/76/104 with the header padding matching the rows.
  - The Boldest Call name column is FLEX.
  - Side-by-side styled tiles in a row share one height.
- **All pill = ⓘ height, everywhere** (follow-up to Dec 2-1). The 27 captured "Button - Player: …" pills had a 44 min-height; it's cleared and they are now 32. 18 "Player filter" instances had been overridden to 43–44 (16 on the Components board); they are now 32. All 29 pill + ⓘ pairs share height and centre. The open-list panel `2027:26522` is re-anchored 6 below the pill.
- **3 Dec · leaderboard gap centred** (client; report `Dec 3-1.pdf`). The "Ratings · you, fans, gap" stacks (28, Journal home ×3, the sheet, drill-downs) are now cross-axis CENTER, so the arrow and difference, or "=", sit centred between You and Fans. Prototype: `.j-row-rating > .j-cell-gap { justify-self: center }`.
- **One match card.** The Phase 1 "Home match card" set `1921:22502` (10 states) follows the Club Hub rate card. The Rate matchday cards are the compact version. Prototype: `components/MatchHero.tsx`, used by Club Hub, Home (all states) and Rate.

| Frame | ID |
|---|---|
| Club Hub · Default v1.2 | `25:13555` |
| Club Hub · Overview · Nothing to rate v1.2 | `62:14248` |
| Insights · MOTM Race | `29:13784` |
| Insights · Fan Mood | `29:13916` |
| Insights · Players | `30:13850` |
| Insights · Matches | `30:13973` |
| Insights · Manager | `30:14063` |

24 Nov (mobile dev's notes, redone the same afternoon): the five Insights headers lead with the club. "Insights" is a frosted pill with the trend icon next to the back button (pills `1078:15528`, `1078:15531`, `1078:15534`, `1078:15537`, `1078:15540`, inside the "Top bar · back + Insights" rows `1076:15528`–`1076:15536`); the crest is 72 with a 50 logo and a soft light, the heading "Sturm Graz" is 38, and headers are 180 tall like the prototype. Manager vs Team (`30:14088`): the score row is now "Head to head · Manager vs Team" `1080:15528`, two joined 162x151 panels (Manager `1080:15529` outlined, Team `1080:15530`) with tie and ball icon medallions, and the round gap badge `1080:15553` (−0.7, coral) set into the seam.

23 Nov: Club Hub section tabs are one pill with icons (`936:13558`), and the page is a navy-to-blue gradient instead of black. The five Insights frames got the same: "Tabs (sticky) · pill" holds a 358 pill that clips a sideways-scrolling Track (trophy, face, shirt, ball, clipboard icons), with each frame's Track shifted so its open tab sits centred, as the prototype scrolls it. My Journal keeps its own green tabs.

### 08 · My Journal

**4 Dec · Card library: every Journal card built once.** No report yet.
- Band **"Card library"** `2242:27287` in 08 at section-relative (120, 36990), 4671 wide, hugs its height. Labels are `2242:27285` and `2242:27286`. Section 08 is now 44130 tall.
- Six chapter rows: Patterns `2262:38574`, MOTM Profile `2262:38578`, Rating Identity `2262:38582`, You vs Fans `2262:38586`, Manager & Team `2262:38590`, Player Patterns `2262:38594`. Each card sits in a "Slot · <card>" frame: a label, then the component.
- The library holds 36 main components (61 variants). They feed 174 instances across 08 and 09, which replace about 175 hand-copied frames.
  - Every card in screens, Live and early-season screens, mockups, flows, "Card /" frames, spec boards and section 09 is now an instance. Live, early-season and player text are instance overrides.
  - Variants exist only where the layout really differs: Live, Player, Own card, Premium, and the How You Rate player states.
  - **Card frame IDs in older entries below are gone.** Their places now hold instances. Find a card through its main component.
- Main components (`Journal card / <title>`):
  - MOTM Profile:
    - Your MOTM Picks `2258:37688` (badged, Premium)
    - Your MOTM Rating Range `2248:32379` (Default, Player = Salah picked)
    - Your Boldest Call `2245:28710`
    - Your MOTM Split `2251:35702`
    - Where You Disagree Most `2248:29973`
    - Goals in Your Big Calls `2249:32385`
    - MOTM Picks by Position `2249:32966`
    - Goals & Assists `2251:36107`
    - Your Standout Factor `2251:36408`
    - Your MOTM in Wins and Losses `2258:37737`
    - Your MOTM Independence `2258:38125`
    - Home or Away `2257:37209`
  - Rating Identity:
    - Your Rating Baseline `2257:35675`
    - Your Rating Range `2257:35733`
    - How You Rate `2258:36958` (Default, Player, Player · no go-to score, Player · not enough yet)
    - Goal Contributions `2251:36829`
  - You vs Fans:
    - Agreement with Fans `2249:33302`
    - Above or Below the Fans `2251:34536` (Default, Live, Own card, Player)
    - Where You Differ `2248:31657`
    - When You Strongly Disagreed `2257:37142` (Default, Premium)
    - Where You Agree Most `2251:36928`
    - Your Player Percentiles `2258:38279`
  - Manager & Team:
    - Manager vs Team `2255:34131`
    - Your Rating by Result `2255:34622`
    - The Manager: You vs the Fans `2255:35142`
    - The Manager by Result `2255:35494`
  - Player Patterns:
    - Player Pattern `2255:36391`
    - Results and Your Players `2258:36629` (Default, Player = Salah)
    - Your Ratings by Position `2255:37212`
    - Unsung Hero `2259:37785`
    - Mr Consistent `2259:37990`
    - Highs & Lows `2259:38176`
    - Scapegoat `2259:38334`
    - Moments Player `2259:38511`
    - More types to come `2259:38703`
  - Live variants: Boldest Call, MOTM Split, Disagree Most, Picks by Position, Goals & Assists, Standout Factor, Rating Baseline, Agreement, Above or Below, Where You Differ, Rating by Result, and both manager cards. Every other Live copy is the Default variant with Live text overrides.
- **"Journal pattern / Set footer"** `2261:39713` covers the dots and "Next <card>" under every swipe set. It has variants Steps=2–6 and 35 instances; the title and lit dot are overrides.
- Other cleanup:
  - Copies that differed only by capture drift (old kit drawing, a few px of column width, 390 vs 358 reflow) were folded into Default. The main card is the reference.
  - The old 390 "Card / The Manager - You vs the Fans" frame now shows the current card, with the chevron on Biggest gap.
  - The flow's Your MOTM Picks card now carries the Premium badge, like the others.
  - 13 hidden layers that no instance ever showed were removed from the masters.
  - "More types unlock as you rate" is now "More types appear as you rate", in Figma and in components/Journal.tsx. The 09 label "what Premium unlocks" is now "what Premium adds".
  - Both line-up screens (`377:781`, `2121:26637`) use numbered "RATEM kit" instances on the pitch, the same as Club Hub. The other 217 kits in 08 (Home lists, sheets, drill-downs, spec boards) are still captured drawings.
- How to edit: change the main component in the Card library, and every screen, flow and board updates. Keep the frame name "Moment" out of new cards: place an instance instead.

**4 Dec · MOTM detail, ⓘ sheet and Premium Your MOTM Picks.** Report: `Dec 4-2.pdf` (6 pages).
- Spec board **"MOTM detail, ⓘ and Premium · spec"** `2227:27192` in 08 at section-relative (2510, 31260), 2190 × 4792; labels `2227:27190` / `2227:27191`.
  - End rows: states `2227:27196` (All players `2227:27197`, One player picked `2227:27223`, Long names · 360 `2227:27249`, Numbers `2227:27275`), rules `2227:27302`.
  - ⓘ: row `2230:27191` (The ⓘ `2230:27192` with the 44 tap area, Sheet · short `2230:27235` / phone `2230:27239`, Long text · large type `2230:27325` / phone `2230:27329`), rules `2230:27417`.
  - Premium: scope table `2232:27255`, states `2232:27289` (entitled `2232:27290`, player picked `2232:27437`, free hidden `2232:27603`, free teaser `2232:27617` with teaser instance `2232:27622`, home tile `2232:27638`), handoff `2232:27686`, open questions `2232:27703` (gold).
- New component **"Sheet · How this works"** `2229:27192` in the Components board, row `2229:27190` at (64, 5491). Text properties `Title#2229:0`, `What's counted#2229:1`, `How it's worked out#2229:2`. "Card info · ⓘ" `1938:25745` got a description (32 circle, 44 tap, Open = sheet up).
- Existing frames:
  - Premium badge above the question on Your MOTM Picks `459:836` (badge `2233:27279`, frame `2122:26663` hugs it) and on the player view `457:798` (badge `2233:27284`), which moved from 08 to section 09 at (2470, 3990), labels `344:14340` / `344:14341` with it; label `2122:26740` updated.
  - Journal home tiles, Your ratings view, free launch default: `378:897`/`378:900` and `380:905`/`380:908` now "7.7–8.7 / Your usual MOTM rating" (pending; Premium keeps the most-picked MOTM).
  - The old inline ⓘ example `1945:26326` is now "ⓘ pressed": inline panel `1945:26388` removed, labels `1945:26391` / `1945:26392` updated.
  - Big Calls board ⓘ rule `2218:27223` now says the ⓘ opens the How this works sheet.
- Prototype:
  - `InfoSheet` in components/ui.tsx; `Moment` ⓘ opens it, `badge` prop; review link `?info=<card id>`.
  - `motmRange`: ties to the more recent match at both ends, incomplete matches left out; end rows wrap in three chunks (`.j-ext-who` / `.j-ext-where` / `.j-ext-when`), review link `?stress=names`.
  - Premium: `MyMotmPicks premium` first in MOTM Profile on `?plan=premium`; `PremiumMotmTeaser` on `?plan=teaser`; home tile switches on plan.
- Open for product: confirm "Your MOTM card" = Your MOTM Picks; free state hidden or teaser; home tile for free fans; MOTM picks sort in Your player ratings.

**4 Dec · Big Calls eligibility, progressive disclosure, evidence-based wording.** Report: `Dec 4-1.pdf` (8 pages).
- Spec board **"Big Calls eligibility · spec"** `2215:27162` in 08 at section-relative (120, 31260), 2190 × 5443; labels `2215:27160` / `2215:27161`. Section 08 is now 37103 tall.
  - Title `2215:27163`, intro `2215:27164`; eligibility rules `2215:27166` (the four cards, thresholds unchanged).
  - Card counts row `2215:27183`: 0 `2215:27188`, 1 `2215:27204`, 2 `2215:27363`, 3 `2215:27535`, 4 `2215:27707`, each with its before/after above it; note `2215:27872`.
  - States row `2217:27177`: Loading `2217:27178`, Error `2217:27196`, Checking · none yet `2217:27214`, Checking · cards stay `2217:27230`, New card arrives `2217:27380`.
  - Rules: new card `2218:27191`, disclosure + ⓘ `2218:27211`, evidence-based wording guideline `2218:27228`, copy before/after `2218:27248`, copy pending approval `2218:27274` (gold), handoff `2218:27291`, open data questions `2218:27311`.
- List toggle instances added to the Big Calls tables (See all N matches / players / big calls): `2212:27133`, `27137`, `27141`, `27145`, `27149`, `27153`, `27157`, `27161`, `27165`, `27169`, `27176`.
- Copy changed across 08/09/10 (evidence-based):
  - DNA line `239:825`, `241:803`, `221:14337`;
  - manager by result `543:15686`, `543:15118`, `541:14622`, `1867:21544`;
  - story two runs `960:15872`;
  - Goal Contributions headline `1045:15882`, `1042:15596`, `1866:21343`, `2027:26487` and line `1045:15883`, `1042:15597`, `1866:21344`, `2027:26488`;
  - Fan Identity headline `239:786`, `378:836`, `380:836`, `2116:28460`, chip "Attack first" `239:798`, `558:14603`, `378:848`, `380:848`, `2116:28469`;
  - Highs & Lows question `563:14790`, `1867:22091`; quiet line `2123:27470`; Next → Goals in Your Big Calls `1864:21740`.
- Prototype:
  - `bigCallsEligible` + `BIG_CALLS` in lib/journal.ts; `BigCalls` in components/Journal.tsx;
  - SwipeSet `status` (ready / loading / error / checking), `empty`, `more`, `newLabel`, keeps the card by key, fresh dot + "New big call" line;
  - review links on /my-journal/motm: `?calls=0|1|2|3|4`, `?callsStatus=loading|error|checking|new`, `?sets=open`.
- Open: copy on the pending board needs a yes; three data questions (fans' MOTM tie, missing assists, calculating time); Premium Fan DNA type lines still read as reasons.

**3 Dec · client feedback on My Journal (7 points).** Report: `Dec 3-6.pdf`.
- **Your ratings / v Fans switch.** "View switch · Your ratings / v Fans" sits above Your player ratings in Home Default `378:781` (Your ratings on), After rating `380:781` and the new **Home · v Fans** `2116:28008` at (4376, 605), labels at y 515.
  - Your ratings view: rank tabs show Your rating + MOTM picks only (the other two segments hidden), rows show your number only, "You" over it, no highlights' fans number, no Live/Final note. Match cards: You + Your MOTM band (`Your MOTM` cells), no agreement marker, "Player by player: your ratings", first card folded.
  - v Fans: yellow "Fans' MOTM picks: N" pills next to the green ones (Salah 8, Van Dijk 3, Mac Allister 1, Alisson 1).
  - All players sheet `379:781` is the Your ratings view; **sheet · v Fans** `2120:27041` at (3436, 1760).
  - Line-up `377:781` is the v Fans view; **line-up · Your ratings** `2121:26637` at (3906, 1760).
- **DNA art** moved to the Rating Identity tile ("Art · fan DNA (Rating Identity)", replacing the gauge) in 378, 380 and 2116:28008; removed from Fan identity. Tile line: "Your usual rating · fans' usual 7.0".
- **MOTM Rating Range**: rows read "Alisson 5.9 · @ Man City · 9 Nov" (no score, rating coloured, pill hidden) and the header has the All pill, in `1045:15911`, `1938:25751`, `1938:25808`, `1938:25865`, `1945:26327`. New flow frame "02b · Salah picked" `2126:26479` at (3720, 22840).
- **Your MOTM Picks is Premium**: card `459:836` moved to section 09 frame `2122:26663` at (1530, 2930); removed from `455:798` and `465:798`. Flow 01 retitled "· Premium".
- **No placeholder cards**: new state frame "MOTM Profile · early season" `2123:26635` at (1086, 5399): one big call + "More big calls appear as you rate more matches."
- **Your Rating Range**: mint number labels on both ends of the usual band in `456:921`, `458:922`, `1866:21217` (Usual tag and full-range tags removed).
- **Goal Contributions** wording (question, "+1.5 higher with a goal or assist", the comparison line) in `1045:15872`, `1042:15581`, `1866:21328`, `2027:26471`.
- **You vs Fans**: Above or Below shows three players + "See all 6 players" in `361:781`, `359:781`, flow 17. Players set removed: Where You Differ stands alone (361, 359, 363, flow 18). When You Strongly Disagreed and Where You Agree Most are Premium in section 09: `2125:26679` (2000, 2930) and `2125:26757` (2470, 2930); section 09 widened to 2980. Flows 19 and 20 retitled "· Premium".

**3 Dec · Journal view modes (DNA art placement + Your ratings / v Fans contract).** Report: `Dec 3-8.pdf`.
- Spec board "Journal view modes · spec" `2141:26479` in 08 at (3436, 2860), labels `2141:26614`/`2141:26615`: visibility table (gold rows = compares in both modes) + states and behaviour (styling, density, transition, empty, partial data, persistence and season switching to confirm, narrow phones).
- View switch moved above the season insight tiles in `378:781` (`2116:29253`), `380:781` (`2116:29421`), `2116:28008` (`2116:29333`).
- Your ratings tiles: MOTM Profile "Salah" + "Your most-picked MOTM · 7/8 times" (`378:897`/`378:900`, `380:905`/`380:908`); Rating Identity line "Your usual rating" (`378:911`, `380:919`). v Fans frame keeps 9/13 and "fans' usual 7.0".
- Prototype: switch on top of the overview; tiles follow the view; fans' side fades in 160 ms; label+number pairs never split (`.j-ev-pair`); ranking names wrap, no ellipsis; line-up "v Fans adds" hint hidden under 5 rated.

- Redo, same day: report `Dec 3-9.pdf` (8 pages: real before/after from the last commit, visibility + states tables, 360/375/390 + stress test, checklist). Prototype only: the switch caption keeps room for two lines (`.j-view-note` min-height 32), so switching never moves the page. Figma done the same day: caption texts `2116:29264`, `2116:29432`, `2116:29344` have min height 32 (switch blocks 76 → 92, frames +16); the v Fans caption got the yellow fans' dot (`rating/fan-line`), like the prototype; Switch styling row `2141:26592` on the spec board updated.

**3 Dec · short player lists + Premium You vs Fans cards.** Report: `Dec 3-12.pdf` (5 pages).
- New local components in 04 Components board, row `2201:26903` ("Row · List toggle · Premium"):
  - "List toggle" `2201:26915`: State=See all `2201:26907` (text property `Label#2201:0`, chevron down) / Show less `2201:26911` (fixed label, chevron up). 322 × 44.
  - "Premium badge" `2201:26916` (the Fan DNA preview pill as a component).
  - "Premium teaser · You vs Fans" `2201:26920`: free-user proposal, pending product approval. 358 wide: badge, title, the two card names + questions (coral / gold left edge), Get Premium outline button. No data.
- Every See all button is now a List toggle instance: `2201:26936` (Above or Below, `361:781`), `2201:26940` (Where You Differ, 361), `2201:26944` (Above or Below, `359:781`), `2201:26948` (Differ, 359), `2201:26952` (`363:781`), `2201:26956` (`464:798`), `2201:26960` (flow 17), `2201:26964` (flow 18).
- Spec board **"Short lists and Premium cards · spec"** `2203:26932` in 08 at (3436, 11650), labels `2203:26930`/`2203:26931`: player list rules `2203:26936`; player-count states `2203:26965` (0, 1, 3, 4, 10, 10 open; cells `2204:26930` … `2204:28223`); widths 360/375/390 `2203:26967`; Premium entitled `2203:26969` (card 1 `2206:26984`, card 2 `2206:27093`, no strong disagreement yet `2206:27212`, rules `2207:27105`); free users `2203:26971` (A hidden `2207:27125`, B teaser `2207:27246`, no-leak rules `2207:27267`); handoff `2203:26973` (entitlement notes, open for product).
- Prototype: `ListToggle`, `PremiumVsFans`, `PremiumVsFansTeaser` in components/Journal.tsx; edge `plan` (hidden / teaser / premium) in the review panel; review links `?abn=0|1|3|4|10`, `?ab=all`, `?plan=premium|teaser`, `?strong=none` on /my-journal/vs-fans.

**3 Dec · usual range end labels + Rating Identity preview vs Baseline.** Report: `Dec 3-11.pdf` (5 pages).
- New local component set **"Usual range · bar"** `2191:26873` in 04 Components board, row `2191:26869`: State = Default `2191:26796` (6.2–7.6), Narrow `2191:26809`, Same number `2191:26822`, Near 0 `2191:26832`, Near 10 `2191:26845`, Both near 10 `2191:26858`. 322 wide (390 track). Labels 40 × 25 on rating/you-text, separate 2 × 14 pins, band min 4.
- Your Rating Range bars swapped for Default instances: `2191:26874` (in `456:913`, Rating Identity `456:798`), `2191:26887` (Live `458:798`), `2191:26900` (flow 13).
- ⓘ layer names rewritten with the shared "usual" method text: Baseline `1940:25933`, `1940:25953`, `1940:26206`; Range `1940:25938`, `1940:25958`, `1940:26211`.
- "fans 7.0" → "fans' usual 7.0": Fan identity `378:844`, `380:844`, `2116:28466` (line break between pairs; grid row 1 → 88; bottom bars moved +14: `1566:17538`, `1566:17555`, `2116:29250`), section 09 `239:794` (list → 185), `558:14601`; season tile spec `1835:21043`; Phase 1 Home teasers (10 texts, `1907:21821` … `1922:25719`).
- Spec board **"Usual range labels and baseline · spec"** `2193:26832` in 08 at (3436, 7560), labels `2193:27102`/`2193:27103`: end-label rules, states grid at 292/307/322 (`2193:26853`), preview vs full card side by side (`2193:27105`, tile clones `2193:27108`/`2193:27156`, card clone `2193:27212`), wording audit table `2193:27255`, data audit note `2194:26903` (build showed 6.5/7.2 vs 6.7/7.4; cause not assumed), decisions `2194:26919` (usual vs season average; story card "usual" = season average), handoff `2194:26925`.
- Prototype: `UsualRangeBar` + `usualText` + `UsualNote` in components/Journal.tsx; review links `?usual=narrow|equal|low|high|crowded` on /my-journal/identity.

**3 Dec · MOTM marks and rating gaps (one contract).** Report: `Dec 3-10.pdf` (9 pages).
- New local components in 04 Components board, row `2163:26479` ("Row · MOTM mark · Rating gap", sets frame `2163:26482`):
  - "MOTM mark" `2163:26500`: Owner You/Fans × Kind Count/Single × State Final/So far. Variants: You·Count `2163:26483`, You·Single `2163:26487`, Fans·Count `2163:26490`, Fans·Single `2163:26494`, Fans·Single·So far `2163:26497` (dashed, fan-bg 35%). Text property `Count#2163:0`. Trophy is a vector bound to you-text / fan-text.
  - "Rating gap" `2163:26509`: Direction Above `2163:26501` / Below `2163:26504` / Same `2163:26507`. Text property `Gap#2163:6`. Arrow Inter Extra Bold 11.5, number Barlow Condensed Bold 13; you-text / status-negative / text-meta.
- Line-ups (gap cells → Rating gap instances, MOTM marks after the name, legend = Your MOTM / Fans' MOTM / Gap = You − Fans, summary "biggest gap" in arrow format): v Fans home `2116:28599` (legend `2116:29035`), drill-downs `454:883`, `462:883`, `461:883`, `463:883`. `461:942` (Alexander-Arnold, exactly 0.3) lost its wrong "apart" mark.
- New fan `386:781` line-up is now Your ratings (under 5 rated, no switch): Fans row `625:14761` hidden, summary `386:978` hidden, rows 2 columns (FLEX + 50), no red marks, green mark on Salah, legend `386:1461` = Your ratings + Your MOTM.
- Pitch: trophies before the numbers in `377:781` (Salah you `377:955`, Van Dijk fans so far `377:1146`) and `2121:26637` (`2121:26820`); `377:843` "↑ 1.2"; legends `377:1242`, `2121:27089`. `377:835` grid + `377:781` now hug.
- Arrow gaps also in Where You Differ (`361`, `359`, `363`, `464:798` + sheet, `1866:21683`; the separate arrow is gone), Ratings by Position (`360:781`, `1867:21851`) and Strongly Disagreed (`735:15070`, `2125:26679`, `1866:21919`, 52-wide "Gap" frame). 0 pills hidden in `379:781` and `2120:27041`.
- Spec board "MOTM marks and rating gaps · spec" `2177:26755` in 08 at (3436, 5093), labels `2177:27019`/`2177:27020`: states table, not-just-colour / size / pitch rules, gap contract, rounding table (example inputs), rounding policy (to agree), QA note for the Aston Villa card (no corrected numbers).
- Prototype: `RatingGap`, `MotmMark`, `gapLabel`, `gapSign` in components/ui.tsx; Strongly Disagreed uses `RatingGap` too; review links `?mstate=same|joint|none` on `/my-journal/rated/<id>`.

**3 Dec · the same rules app-wide (no placeholder cards, patterns not causes, short lists).** Report: `Dec 3-7.pdf`.
- Quiet line instead of an empty card: Fanbase Mood state 31:14054 (line 2130:26479, card 31:14058 hidden); Rating by Result · one result 338:781 (line 2130:26482). Prototype: `MoreLine` in components/ui.tsx; review links `?mood=none`, `?managerTrend=one|none`, `?results=one`.
- Phase 1 Home (1591:7384): Highest rated waiting tile hidden, two tiles fill the row, quiet line under it — 1910:21967 (line 2130:38490) and 1910:22186 (line 2130:38493); label 1910:23341.
- Where You Differ = top 3 + See all 6 players: 361:914, 359:915, 363:911, 464:924, flow 1866:21709 (buttons 2129:26479/83/87/91/95). Prototype `?diff=all`.
- Wording, 56 texts on New Phase 2: result questions → "How do … rate … in wins, draws and losses?", "in losses" not "after a loss", "With vs without" not "Rating impact", Scapegoat question, Fan DNA sheet line 559:14656.

**1 Dec · client feedback on My Journal (9 points).** Report: `Dec 1-10.pdf`.
- **Home header** (`378:781`, `380:781`, `386:781`): 265 tall. Two stats, Match streak then Matches rated, in "Stats · match streak, matches rated" (`378:809`, `380:809`, `386:809`, now a horizontal row). MOTM with fans removed.
- **Section links**: "See all" and "All N players" sit level with their heading (head row aligned top, link 26 tall).
- **Rating rows**: in Home's top three and the All players sheet, the gap moved into "Ratings · you, fans, gap" (You · Fans pills, gap under them, right-aligned).
- **All players sheet** `379:781`: 844 tall (opens full height).
- **Manager by name**: "Head Coach" became "Arne Slot" everywhere, on New Phase 2 (18 texts; the "Manager" line under it became "Head coach") and New Phase 1 (14 texts, plus "Head coach · in the dugout").
- **Fan identity**: moved to just before Your rated matches.
  - "DNA art · your fan identity": `1935:25735` in Default and `1935:25931` in After rating. Back and front strands are flattened vectors; the rungs, trait nodes, sparks and glows are separate.
  - The "Moved by results, like the fans" tile was removed; the third tile spans both columns.
  - New fan `386:781`: the locked panel moved the same way.
- **Card info · ⓘ**: component set `1938:25745` (Closed `1938:25735`, Open `1938:25740`) in row `23:13647` of section 04.
  - The permanent notes were removed from 102 cards in 08, 9 in 09 and 17 in Club Hub Insights (05).
  - Each card got an instance named "Card info · ⓘ — How this works: <the old note>", in a "Header · text + ⓘ" row.
  - Open example: "Your MOTM Rating Range · ⓘ open" `1945:26326` at (3436, 20312), labels `1945:26391` and `1945:26392`.
- **MOTM Rating Range**, rebuilt: `1045:15911` (MOTM Profile), `1938:25751` (Live), `1938:25808` (card frame `1044:15528`), `1938:25865` (flow 02).
  - "Usually 7.7–8.7 / Half of your MOTM ratings fall here."
  - Mint end labels on the band. The usual-player marker and the Your extremes heading are gone.
  - Rows read Lowest MOTM and Highest MOTM, with the line "Usual = the middle 50% of your MOTM ratings."
- **MOTM Picks by Position** (`459:1442`, `455:1464`, `465:1430`, `1864:21846`): "Attackers receive your MOTM most often", 7/13 fractions, and a 3-column row grid (122/58/116).
- **Goals in Your Big Calls** (card 4 of Your big calls, replacing Home or Away): `1942:26175` (MOTM Profile track), `1942:26633` (Live), `1942:26707` (every swipe card).
  - Flow 06 is `1942:26295`.
  - Card frame `1942:26789` at (1556, 16795), labels `1942:26928` and `1942:26929`.
- **Home or Away is now Premium**: flow frame `1864:21745` moved to (3120, 24270) as "12 Home or Away · 3 of 3 · Premium", titles `1942:26458`–`1942:26460`. Premium 10 and 11 now read 1 of 3 and 2 of 3.
- **MOTM Picks · filtered to Salah** `457:798`: "Salah as Your MOTM", Avg 8.7 with its line, "7 times this season", and a table title. The three tiles and the note are gone.
- **Refits**: Insights frames were refitted to their content, with bottom bars at the bottom. Swipe-set track rows match their first card.
- **Manager at the top**, the same evening. Report: `Dec 1-11.pdf`.
  - "Manager row · fixed at the top" (sheet `379:833`) now carries the gap ("Same as fans") and a 3.5% white tint. The name lines up with the players at x 98.
  - Clones sit at the top of Home's top three: `1951:26296` in Default (list `378:991`) and `1951:26348` in After rating (list `380:999`). Both lists are renamed "Your manager, then your top three players by your rating".
  - The sheet label `231:14335` was updated.
- **Shorter gap** (later that evening, `Dec 1-12.pdf`). The leaderboard gap is now just an arrow and the difference ("↑ 0.3", "↓ 0.5"); "vs fans" was removed from 9 VsFansGap frames.
  - "Same as fans" is now "=" (Inter Extra Bold 14, named "Same as fans (=)"), in 6 places across Home Default, After rating and the sheet.
- **Header photo** (same report). "Photo · floodlit stadium from the stands" (`378:788`, `380:788`, `386:788`) now uses image hash `54d7a05d…`, the same file as `public/photos/journal-home-floodlit.jpg`.
  - The overlays (`378:789`, `380:789`, `386:789`) are lighter on top: navy at 22%, 36% at 40%, 82% at 80%, then solid.

**1 Dec · polish on the first three screens (mobile dev's notes).** Report: `Dec 1-2.pdf`.
- **Season insight tiles.** The four tiles without a kit now have lit art in "Tile art" (inside `JournalRail:align`, above the number): a trophy, a rating gauge (the needle on your usual rating), the you-and-fans overlap, and the Manager shirt with a ball.
  - Tiles are 200 tall (196 for a new fan), and the rail lists and their spacers grew to match.
  - New fan `386:781`: the art at 40% opacity, and the gauge without a value arc.
  - New frame "Season insights · every tile" `1835:21004`, with label `1836:21098`, at the bottom of 08. The screens clip the rail.
  - Prototype: `components/JournalArt.tsx`.
- **Rank tabs.** New component set "Journal rank tabs" `1831:20920` in section 04 (row `23:13647`).
  - Four variants (`Active=` Your rating / Fans' rating / Biggest gap / MOTM picks): a 358 × 48 pill, four equal 40-tall segments, the active one #074AFF with a blue glow, labels Inter Semi Bold 12.
  - It replaces the chip rows in Home Default (`1831:20921`), After rating (`1831:20930`) and All players (sheet) (`1831:20939`).
- **Highest / Lowest / Most MOTM.** It's now a "Highlights" frame (`1831:20948` in Default, `1831:21037` in After rating): two tiles (label, kit 46, full name, your rating with the fans' beside it) plus a full-width gold strip for Most MOTM picks.
- **Top-three rows (`MyRatingRow`, 12).** The "vs fans" gap, or "Same as fans", is on its own line under the position and MOTM count. In the prototype it wraps the same way, which fixed an overlap at 360.
- **Rated match cards (all 18 `MatchCardJ`).**
  - Header: crest, opponent (16), "Competition · date" never cut, and the score (20) on the right. The name block was a captured grid and is now a vertical stack.
  - Then "Ratings band:margin" with You / Fans / status cells. The status cell holds Final + "N fans rated", or Live + "final in …"; the Live band is outlined in fan yellow, with "Fans so far".
  - The old status line and the header pills are gone.
  - The card lists are vertical stacks now, not captured grids.
- **Frame changes.** Home Default and After rating now hug their content. Bottom bars moved down by the growth. Everything in 08 below y 4700 moved down 372.

23 Nov: the Journal section tabs are the same pill as Club Hub and Insights ("Navigation - Your insight categories · pill", icons medal / ID card / you and fans / clipboard / shirt, open tab Journal green #0f9a62 with a green glow, Track shifted so the open tab sits centred). Done in all 14 frames with the tabs: 361, 359, 360, 363 (·781), 456, 458, 464, 470, 471, 472, 459, 455, 465 (·798) and 401:781. The tab bar is 15px taller, so frames that hug grew, and fixed frames were grown 15px with BottomNav and Sheet re-anchored. The story group tabs, List/Pitch toggle and sort/position chips are unchanged.

Screens row (y 550)

| Frame | ID |
|---|---|
| Home · Default | `378:781` |
| Home · After rating | `380:781` |
| Insights · MOTM Profile | `459:798` |
| Insights · Rating Identity | `456:798` |
| Insights · You vs Fans | `361:781` |
| Insights · Manager & Team | `471:798` |
| Insights · Player Patterns | `360:781` |
| Home · All players (sheet) | `379:781` |
| Home · Rated match · line-up view | `377:781` |

Card spec notes: MOTM Profile `344:14349`, You vs Fans `344:14351`, Manager & Team `344:14353`.

390 screens (16 Nov): the card-only frames `377:781`, `406:781`, `422:781`, `239:781` and `558:14591` were 358 wide. Each is now a flat 390 frame styled like Home · All players (sheet) `379:781`: brand/navy fill, 8px corners, no shadow, no padding. The card inside stretches to the full 390 width and its layers reflow. The frame IDs are unchanged.

Player by player (16 Nov): every captured comparison (`377`, `378`, `380`, `386`, `454`, `462`, `461`, `463`) now opens with a "Picks · You vs Fans" table (MOTM, Lowest, Highest; e.g. `624:14663` in the line-up view) and marks each side's MOTM by swapping that pill's star for a trophy (green you, yellow fans), with a "MOTM key" item in the key.

Post-match story: moved to section 10 · Post-match insights on 23 Nov (see below).

23 Nov: after the move, section 08 was closed up (three empty bands removed, now 19118 tall), so the row y values below are from before.

States row (y 6030)

| Frame | ID |
|---|---|
| Home · New fan (2 rated) | `386:781` |
| Insights · New fan (2 rated) | `401:781` |
| MOTM Profile · Just rated (Live) | `455:798` |
| Rating Identity · Just rated (Live) | `458:798` |
| You vs Fans · Just rated (Live) | `359:781` |
| Manager & Team · Just rated (Live) | `470:798` |

Card details & mockups row (y 9182)

| Frame | ID |
|---|---|
| MOTM Profile · every swipe card | `465:798` |
| MOTM Picks · filtered to Salah | `457:798` |
| Where You Differ · tap a player | `464:798` |
| Rating by Result · two results | `469:798` |
| Rating by Result · one result | `338:781` |
| You vs Fans · every swipe card | `363:781` |

**Every card, as a flow (1 Dec).** A band at the bottom of section 08, from y 22320; the section is now 31116 tall. Every My Journal card has its own 390 frame, in the order a fan meets it, read like section 10: rows left to right.
- Frame names: `P2 / My Journal / Flow / <n chapter> / <nn> <card> [· i of n] / Mobile / v1.0`.
- Set cards carry their set head ("2 of 4") and footer state (Next / Up next / Back to).
- Frames are 600 apart from x 120. Each has a title above and its prototype link below; a blue tap note sits under the cards where a match opens.
- Rows:
  - MOTM Profile (01–06): `1864:21068`, `1864:21211`, `1864:21281`, `1864:21450`, `1864:21599`, `1864:21745`.
  - MOTM Profile, continued (07–11): `1864:21836`, `1864:21926`, `1864:21998`, plus premium `1864:22062`, `1864:22133`.
  - Rating Identity (12–15): `1866:21151`, `1866:21197`, `1866:21274`, `1866:21328`.
  - You vs Fans (16–21): `1866:21381`, `1866:21428`, `1866:21683`, `1866:21919`, `1866:22030`, plus premium `1866:22152`.
  - Manager & Team, then Player Patterns (22–28): `1867:21331`, `1867:21376`, `1867:21426`, `1867:21504`, `1867:21568`, `1867:21780`, `1867:21851`.
  - Your player types · premium (29–34): `1867:21924`, `1867:21994`, `1867:22077`, `1867:22136`, `1867:22194`, `1867:22273`.
- Groups:
  - header `1869:21698`, row headings `1869:21699`, card titles `1869:21700`;
  - prototype links `1869:21701`, tap notes `1869:21702`;
  - lines `1869:21703` (33), line labels `1869:21704`.
- Line styles:
  - solid light = swipe within a set;
  - blue = scroll / up next;
  - blue dashed = next chapter;
  - purple dashed = premium.
- Row breaks use return lines, as in section 10. Purple bands mark the premium groups.

Swipe set navigation (1 Dec):
- Every set's dot row is now a "Set footer · N of M":
  - progress segments, then a "Next / Up next / Back to" button naming the next insight (sky chevron);
  - a hint line: "Swipe for the next insight", plus "· tap a match to open it" on cards with a match that opens.
- Counts read "1 of 4". A "Next card peek" strip sits at the right edge of each visible card that isn't the last.
- Footers: `361:1434`, `359:1438`, `459:1423`, `459:1601`, `455:1444`, `455:1624`, `464:1444`, `543:15593`, `543:15025`, and Club Hub By position `1496:16445` / `1496:16560`.
- Tap chevrons ("Tap chevron") mark matches that open:
  - the Boldest Call hero;
  - the MOTM Split rows;
  - the Strongly Disagreed rows;
  - the manager's Biggest gap.
- Big calls' subtitle is now "Where your MOTM went against the fans".
- The Live frame `455:798` had Home or Away (`543:14419`) layered over card 2. It is now the 4th card in the strip `455:1011`.

Drill-downs row (y 14818, moved down 620 on 14 Nov)

| Frame | ID |
|---|---|
| Rating by Result · Wins sheet | `472:798` |
| Rated match · from Wins | `454:798` |
| Rated match · from Where You Differ | `462:798` |
| Rated match · from Rating Range | `461:798` |
| Rated match · from MOTM Picks | `463:798` |

The rest of the original cards, 14 Nov (y 16730). Built natively in Figma (RATEM variables, RATEM kit), not captured.

| Frame | ID |
|---|---|
| Card · Home or Away (MOTM "Your big calls", card 4) | `541:14455` |
| Card · The Manager: You vs the Fans ("More on the manager", card 1) | `541:14543` |
| Card · The Manager by Result ("More on the manager", card 2) | `541:14629` |

Also on 14 Nov: Home or Away was added to the "Your big calls" set in MOTM Profile `459:798`, MOTM Live `455:798` (Live numbers) and the every-swipe-card mockup `465:798`. The "More on the manager" set was appended to Manager & Team `471:798` (set `543:14561`) and Manager & Team Live `470:798` (set `543:15129`).

Only-when-it-happens story cards, the two-runs family and the rare moment cards: moved to section 10 on 23 Nov.

Your records (after launch) stays here: Home · Your records shelf `664:14735`, Your records · every tile `664:14914`.

The last of TechAhead's original Journal cards (17 Nov, y 20504; section 08 is now 21700 tall). Built natively (RATEM variables and kit).

| Frame | Lives in | ID |
|---|---|---|
| Card · Results and Salah | Players, after Player Pattern | `734:14969` |
| Card · Results and Your Players (All, default) | Players, after Player Pattern | `734:15047` |
| Card · When You Strongly Disagreed | You vs Fans, card 2 of 3 in "Players: you vs the fans" | `735:15070` |

The old banded How You Rate Salah (`733:14969`) was deleted on 24 Nov and the row closed up; How You Rate is now in the 24 Nov row below. The screens show these cards too: Results and Your Players in Player Patterns `360:781`, and Strongly Disagreed as card 2 of 3 in You vs Fans `361:781`, its Live state `359:781` and the every-swipe-card mockup `363:781`.

Client's new cards (24 Nov thread, y 19940; section 08 is now 21222 tall). Everything from the mockups row down moved 800 lower so the taller screens fit.

| Frame | Lives in | ID |
|---|---|---|
| Card · How You Rate · exact scores (replaces the bands) | Rating Identity, card 3 | `1041:15528` |
| Card · How You Rate Salah · later in the season (sample, 30 ratings) | same, player filter | `1041:15621` |
| Card · How You Rate Salah · no go-to score yet (13 ratings, all different; second round) | same, player filter | `1059:13555` |
| Card · How You Rate Núñez · not enough yet (11 of 12; was Salah 13 of 20) | same, player filter | `1041:15710` |
| Card · Goal Contributions (new) | Rating Identity, card 4 | `1042:15581` |
| Card · Your MOTM Rating Range (new) | MOTM Profile, under Your MOTM Picks | `1044:15528` |
| Card · Above or Below the Fans · own card | You vs Fans, after Agreement (left the swipe set) | `1045:15528` |

Screens updated to match: Rating Identity `456:798` (new How You Rate + Goal Contributions), MOTM Profile `459:798` and its Live `455:798` (MOTM Rating Range), You vs Fans `361:781` and its Live `359:781` (Above or Below after Agreement; set is 1 / 3), every-swipe-card mockup `363:781` (Above or Below removed). Spec notes `344:14349` and `344:14351` moved under the taller screens and rewritten. Rating Identity Live `458:798` never had How You Rate, so it wasn't changed. Labels `1045:16538`–`1045:16551`.

Second round (24 Nov, same thread; Warren: one headline, one visual, extra detail optional): How You Rate takeaway is just the 9-or-higher line plus "That's 5 of your 143 ratings", the answer line carries the sample size, a player needs 12 ratings (new frame `1059:13555` + labels `1059:13635`/`1059:13636`; the row from Núñez on moved one column right). MOTM Rating Range lost its takeaway (the defeats reading is Premium) in `1044:15528`, `459:798`, `455:798`. Goal Contributions lost its takeaway and got a small "You +1.5 · Fans +1.0 · same players, same matches" line (`1058:13809` in the card, `1058:13814` in `456:798`). Above or Below: each player's counts sit under their part of the bar (frames "Counts", in `1045:15528`, `361:781`, `359:781`); `361:781` grew 102, so spec notes `344:14350`/`344:14351` moved down 102.

Third round (Michel, 24 Nov pm): Goal Contributions shows the fans' actual averages under yours in each box. Each box got a "You · 8.1" row ("You" label on the big number's baseline, both big numbers green) and a smaller "Fans · 7.8" row under a hairline: card `1042:15581` rows `1084:15538`–`1084:15545`, Rating Identity `456:798` rows `1084:15528`–`1084:15535`. The BottomNav on `456:798`, `361:781` and `359:781` was put back at the bottom of each frame (earlier rounds had changed the frame heights without moving it).

MOTM Picks by Position art (Michel's Figma comment, 25 Nov): every row has the 26px position icon in front of its name, as in Your Ratings by Position (`360:1039`). Attack, Midfield and Defence are clones of `360:1070`/`360:1087`/`360:1104`; Goalkeeper is a new keeper glove (one vector, same 1.625 stroke). The leading row's icon is green, the others white at 45%. Rows are 44 tall (were 36), columns 122/22/36/108, left padding 10. Icons: MOTM Profile `459:798` `1118:15528`–`1118:15542`, Live `455:798` `1118:15544`–`1118:15558`, every-swipe-card mockup `465:798` `1118:15560`–`1118:15574`. The swipe row grid in `459:1430` and the stacked row in `465:1420` grew to fit, and `459:798` and `465:798` grew by the same amount with their BottomNav moved down. `455:798` didn't need to grow, because its tallest card already sets the row height.

390 frames (17 Nov): the last 15 frames at 370 are now 390, flat like `379:781`: `338:781`, `457:798`, `469:798`, `541:14455`, `541:14543`, `541:14629`, `550:14522`, `550:14595`, `550:14897`, `563:14686`, `563:14784`, `563:14969`, `563:15153`, `563:15262`, `564:14660`.

### 09 · My Journal · Premium (later)

4 Dec: every card in 09 is now an instance of its main component in the 08 Card library (see "4 Dec · Card library"). The card IDs below no longer exist. The row titles are unchanged.

Fan DNA preview `239:781`, Fan DNA sheet `241:781`, (Story end note `420:781` moved to section 10, 23 Nov), Unsung Hero card `358:14341`, Premium backlog `358:14391`.

Fan archetypes (Michel's "RATEM Fan Archetypes" doc, 14 Nov, y 4830): fan identity card from V1.5 `558:14591`, Fan DNA sheet with archetypes `559:14589`, archetype reference board `558:14624`. The older Fan DNA preview `239:781` and sheet `241:781` are labelled "V1, before archetypes".

Premium cards · designed (later), 14 Nov: MOTM in Wins and Losses `550:14522`, MOTM Independence `550:14595`, Player Percentiles `550:14897`. The two story cards (Among all fans `550:14900`, Advanced Fan Split `729:14969`) moved to section 10 on 23 Nov.

Player relationships on Michel's "Player Relationship Logic" (14 Nov, y 3990, sample full season of 30 matches): Unsung Hero `563:14686`, Mr Consistent `563:14784`, Highs & Lows `563:14969`, Scapegoat `563:15153`, Moments Player `563:15262` (replaces Rarely Dominant). Row "Player relationships · Michel's logic" (y 1970): "More types appear as you rate" (renamed 4 Dec) on the real 13 matches `564:14660`, rules board `564:14661`. The earlier versions (`552:*`, `358:14341`) were removed.

### 10 · Post-match insights (23 Nov, was Fan Match Insights)

**30 Nov · rows, read left to right like a page.** The section is 11630 × 11886 (it was 10000 × 18400). Five rows each start at x 120 and break only where a group ends. The frames in a row are 600 apart, the row's group headings sit at its top, and the frame tops are 700 below that (420 in rows without note boxes).

| Row | Heading y | Frame top y | Groups, left to right |
| --- | --- | --- | --- |
| 1 | 700 | 1400 | Ways in (`173`, `896:13697`, `896:13710`, `896:13801`, `896:13977`, `422`), then Your Patterns: 01, after a win, 02, 03, steady day, Last vs, On a run, two runs 1–3, 04, 05 |
| 2 | 2774 | 3474 | Vs Fans: chapter, 06, MOTM tie, 07, same weakest link, 08, the four 08 extras incl. two Premium. Then End (`418`, `421`, `420`) and the fans' view (rated, 4 frames) |
| 3 | 4848 | 5268 | The fans' story: ways in `896:13892` / `406`, then 01–06b. Then Vs Fans · Final |
| 4 | 6642 | 7062 | Records & milestones: launch, then after launch (Rare cards, rules board, note) |
| 5 | 8537 | 8957 | Handoff & checks: card map, D-10, D-09 |

How the rows read:
- A variant sits right after the card it replaces, on a dotted line ("instead of …").
- An extra sits right after the card it follows, on a dashed line ("after 01", "after 08 · final only").
- "Flow · lines" `977:15619` has 37 lines between neighbouring cards. The only row break in the story is 05 → Vs Fans chapter: the line leaves 05 to the right, drops into the gap under row 1, runs back to the left edge and enters row 2. Its label `977:15564` sits on the return line.
- Row 2 got its own heading, "If you rated: your match story, continued" `1670:17910`.
- Vs Fans · Final moved up next to the fans' story (both are what you see after the window closes), so the rows stay about the same length.
- Each way-in card has its blue "opens on" caption under it.
- Titles, notes, links, D-09 tags and the Season / Rare pointers move with their frames.
- The note boxes sit 550 above their group's frames.

Removed: the FIXED / FLUID row labels. The header text `978:15591` explains the rows and the line styles, and the legend entry reads "Instead of the card before it".

The coordinates in the paragraphs below are from before 30 Nov; the node IDs still hold. Reports: `Nov 30-3.pdf` (one line, superseded) and `Nov 30-4.pdf` (rows).

One flow for everything after a match, read left to right, with lines between the cards: solid = always, dotted = instead of, dashed = only when it happens (green Your Patterns, gold Vs Fans · final only, purple Premium, orange Rare), blue = way in. Coloured bands group Your Patterns, Vs Fans, End, the fans' view and the fans' story. The link under each phone opens the same card in the prototype; story links take `?m=<key>` since 23 Nov (`?m=high`, `?m=weakest`, `?m=end`…), checked on all 44 links. Header `978:15590`, legend `978:15606`, groups "Flow · lines" `977:15619`, "Flow · line labels" `977:15620`, "Flow · group bands" `977:15621`, "Prototype links". Section 10000 × 10800.

Ways in (x 120): Not rated yet `173:781` (rate → the reveal), Just rated ring + hint `896:13697`, Watched `896:13710`, Window closed · final Vs Fans ready `896:13801` (opens on 06), My Journal rated matches `896:13977`, older way in · rated card `422:781` (picks table `616:14681`). In the fans' story lane: Not rated ring `896:13892`, older not-rated card `406:781`.

If you rated · core row (y 2240, columns 600 apart from x 1000): 01 Rating reveal `176:781`, 02 Clear standout `177:781` (scene `1070:15528`), 03 Vs your usual `163:781`, 04 By position `178:781`, 05 Manager `167:781` (scene `777:15531`), 06 MOTM vs fans `419:781` (scene `803:15531`), 07 Agreement `166:781` (scene `812:15531`), 08 Biggest difference `168:781` (scene `897:15538`), 09 End (window open) `418:781`.

02 Clear standout (was Top 3) is "only when it happens" since 24 Nov: your top player 1.0+ clear of your second (no ties), headline "Salah stood above the rest today" (`1059:15610`). Later on 24 Nov the podium was replaced by the breakaway scene `1070:15528` (lit leader, muted pack, gap marker; the label `1071:15528` is real text) and the numbers row `1071:15530` (top player, rating, gap, next closest); the card is now green. Its lines `977:15537`/`977:15538` are green dashed with the label `1061:15528`. Story frames from matches that now skip it got one segment fewer and a counter one lower: `421:781`, `420:781`, `728:14969`, `546:14351`, `170:781`, `546:14504`, `960:15532`, `960:15629`, `960:15726`, `663:14952`.

Above the core row (y 1040, "instead of"): A steady rating day `728:14969` (03), Vs Fans chapter `856:13555` (overlay on 06, not a card), MOTM tie `795:15531` (06; it was loose on the page outside any section), End · window closed `421:781`, then the fans' view (rated) 1/4 `423:781`, 2/4 `425:781`, 3/4 `426:781`, 4/4 `424:781`.

Below the core row (rows 1180 apart from y 3440, "only when it happens"): after 01 After a win `546:14351`; after 02 Season high `546:14417` (scene `878:15531`); after 03 Last vs `727:14951`, On a run `546:14504`, two runs at once 1/3 `960:15532` · 2/3 `960:15629` · 3/3 `960:15726`; after 07 Same weakest link `548:14351`; after 08 Not your usual with the fans `170:781`, The manager vs the fans `548:14558`, Against the fans again `548:14443`, Premium Among all fans `550:14900`, Premium Advanced Fan Split `729:14969`; Rare moment (after launch) Biggest gap ever `663:14663`, vs Man City 1/3 `677:14951` · 2/3 `663:14821` · 3/3 `677:15025`, Boldest MOTM call `663:14952`, rules board `678:15399`; End with the Premium note `420:781`. Notes: Your Patterns extras `978:15575`, Vs Fans extras `978:15580`, Premium `978:15584`, Rare `978:15587`.

If you didn't rate · the fans' story (y 9640): 01 Fans' match rating `399:781`, 02 MOTM vote `402:781`, 03 Highest and lowest `400:781`, 04 Most divisive `405:781`, 05 Widest ranges `403:781`, 06 End · not rated `414:781`, 06b End · nothing open to rate `415:781`.

Records & milestones band (25 Nov, Michel): record cards have their own band at the bottom of the section (frames at y 11400). Launch band (gold): Season high `546:14417` (x 1000) and the new Season low `1139:15528` (x 1600, scene `1139:15794`, prototype `/my-journal/match/arsenal?m=low`). After-launch band (orange): Biggest gap ever `663:14663`, vs Man City 1/3 `677:14951` · 2/3 `663:14821` · 3/3 `677:15025`, Boldest MOTM call `663:14952`, rules board `678:15399`, Rare note `978:15587`. Their labels and prototype links moved with them. The old "after 02" pipe, the rare pipe and their labels were removed; a short pointer text sits where the cards used to be (x 1600 and x 6400, y 3290). Row labels on the main flow: FIXED (y 2012), FLUID · only when it happens (y 3222), FLUID · swaps in (y 842). Created `1140:15528`–`1140:15542`; the legend entry "Rare moment (after launch)" was recreated as `1142:15528`.

Vs Fans · Final band (25 Nov): below Records & milestones (section now 10000 × 14300; frames at y 12900). Final versions of 06 MOTM vs fans `1146:15528` (x 1000), 07 Agreement `1146:15688` (x 1600) and 08 Biggest difference `1146:16236` (x 2200), cloned from the live frames: "so far" removed, the Live line renamed "Final line" (tick + "Final · 666 fans rated", quiet white fill, no timer). Prototype links `/my-journal/match/open?window=closed&m=motm|agreement|difference` (review param `window=closed`). Band `Group · Vs Fans · Final`, heading "Vs Fans · Live and Final" at y 12400. The main-flow Vs Fans band label `977:15531` now reads "VS FANS · LIVE · \"so far\" until the window closes".

One story per player (25 Nov, product): Season high `546:14417` now shows Núñez 7.8 (was Salah; Salah's season high is one line on the standout card). New frame "02 Clear standout · with a season high (vs Man City)" `1168:15725` at x 2200 in the launch band (line `1168:15909`, link `mci-home?m=podium`, labels `1168:15910`/`1168:15911`). The launch band is 1650 wide, and both Records bands start 235 above the frames. Records heading `1140:15534` and Live/Final heading `1146:16499` now state each band's purpose and the overlap rules. The Season low crest `1139:15547` is now Arsenal red.

Season records (26 Nov, client + product). Season highs now share one card, gold is for all-time records only, and season records need a minimum history.

The launch band `1140:15531` is now 3450 wide, with frames at y 11400:
- x 1000: Season high · one player `546:14417`, now Mac Allister vs Newcastle, 2/10. The "Also a season high" line is gone.
- x 1600: two players, vs Chelsea `1284:16219`.
- x 2200: more than three, vs Man City `1283:15987`. It has the kits group `1283:16255`, three panels and a "See all 7 season highs" pill.
- x 2800: See all `1283:16335`, a bottom sheet over a dimmed, blurred story, 7 rows.
- x 3400: Season low `1139:15528`.
- x 4000: Clear standout (vs Man City) `1168:15725`, with no season-high line.

Season high scene:
- Recoloured from gold to green: about 170 paints mapped, and the story's radial background is now #0b5a3c.
- On the shared cards, the scene has no player and the RATEM kit instances (Size L) stand in it.

Season low:
- The player is slimmer: torso and arms in the Rim light left, Rim light and Player groups (`1279:15992`–`1279:16008`).
- The rain-on-shoulder marks moved to match.
- The shirt name is 86% of its old size.

Corner badges replace the eyebrows: `1279:15985` (Season high, green) and `1279:15988` (Season low, coral), each in a right-aligned "Badge row".

Moved along with the frames:
- The after-launch group moved +1800 (Rare frames now x 4600–7000, rules board x 7600, note x 8700).
- The prototype links in the group `978:15574` moved too.
- New links: `1285:16255`–`1285:16257`.
- New labels: `1284:16512`–`1284:16517`.

Prototype links:
- `/my-journal/match/newcastle?m=high`
- `/my-journal/match/chelsea?m=high`
- `/my-journal/match/mci-home?m=high` (then See all)
- `/my-journal/match/arsenal?m=low`

Manager tab (25 Nov): Home vs Away in `30:14063` is season-only ("Fan manager rating · 2025/26 · 8 home, 8 away fixtures", 6.8 / 6.0, averaging the 6.4 season figure). New frame "Insights / Manager / Manager vs Team · level" `1168:15546` at x 3370 in section 05 (now 3860 wide) with label `1168:15706`: Team 6.4, neutral gap badge `1168:15632` "0.0 · Level", line "Manager and team rated equally".

Manager tab, second pass (25 Nov): a third state frame "Insights / Manager / Manager vs Team · manager higher" `1179:15562` at x 3840 (section 05 now 4330 wide), with label `1179:15722`, Team 6.1 and a yellow "+0.3" badge. The three state labels now say what each shows: `33:14342` (sample, manager lower), `1168:15706` (level), `1179:15722` (higher). The season is now named on Team Rating by Result `30:14045`, Who's Up `29:14017`, and the Manager Trend context in `30:14128`, `1168:15660` and `1179:15676`. The Season low label now says 4+ earlier ratings (same as Season high; it said 5+).

Journal calculation fixes (25 Nov), the text that changed in Figma: the Where You Differ context reads "Your usual rating vs the fans'" (`361:903`, `359:904`, `363:900`, `464:913`). The Boldest Call note now gives the real rule (`459:1158`, `455:1159`, `465:1155`). The Manager vs Team last-match line now compares with your usual from earlier matches only: −0.5 vs 6.4 (`471:885`/`471:889`, `472:878`/`472:882`) and, in the live state, +1.0 vs 6.3 (`470:885`/`470:889`). In the MOTM every-card mockup `465:798`, SwipeSet `465:997` now hugs its stacked cards: the grid row had been 538px too short for the four cards (Home or Away hung over the next set). The frame is now 5208 tall, with the BottomNav moved to match.

Season MOTM Race card v2 (25 Nov, the mobile dev's note): it replaces the old card in Club Hub Default `25:13555` (new card `1211:15899`; frame now 2706 tall, hugs) and Overview after rating `62:14248` (new card `1211:16005`; frame now 673). A states row in section 05 at y 2300 has the leader `1210:15578` (x 550), the tie `1210:15785` (x 940) and the end of season `1210:16009` (x 1330), with label `1211:16111` at y 2200. Each card is editable:
- the scene is vectors from `components/RaceScene.tsx`;
- the kits are RATEM kit instances (`23:13641`);
- the chase strip has one rectangle per award (the missing award has a dashed gold stroke);
- the badge is a gold gradient pill;
- the button is frosted, with the label centred between an empty 30px pad and the gold arrow (25 Nov pm: the small kits that were in it were dropped as clutter).
Prototype links: `/club-hub`, `/club-hub?racetie=1`, `/club-hub?season=archived`.

Club Hub match card, line-up open (26 Nov): what Show opens on a rated full-time card, built to match the prototype (vs Manchester City, 12 Jan, 4–1). It sits in section 05 at y 2300, with label `1267:16316` at y 2200. The section is now 3681 tall.
- The closed card `1267:15794` (x 1800) is a copy of section 10's watched card `896:13710`, with the data changed: Sturm Graz on top, and Man City keeping the opponent's story ring, dimmed.
- The open card `1267:15876` (x 2250, 390 × 1241) shows Hide with the arrow flipped. Its line-up frame is `1267:15958`:
  - the head coach and the fans' rating;
  - the pitch `1267:15971`: a navy gradient, the markings as vectors, and 11 player cards with RATEM kit instances (`23:13641`; Alisson is the Keeper kit) and fan pills bound to `rating/fan-*`;
  - the bench `1267:16248`: 3 × 3 auto-layout.
- The prototype's 358 pitch is widened to the 390 frame (the cards sit 16 from the edges).
- The line-up ratings are the prototype's sample numbers.

Line-up pitch, D-44 (RAT-119, 1 Dec): one pitch component behind every line-up. The keeper's end is the reference: no six-yard boxes, mirrored penalty boxes, halfway line and round circle exactly in the middle.
- Component "Pitch · field" `1886:21515` in section 05 (x 180, y 9620): Grass (gradient) plus a Markings frame.
  - Penalty boxes 254 × 88 at 390 (65% of the width; depth 22.6% of the width), off the top and bottom edges; constraints SCALE / top or bottom.
  - Halfway line 2 px at half height (stretch / centre); centre circle Ø 134 (centre / centre). Lines white 16%, 2 px.
- Club Hub card pitch `1267:15971`: the old "Pitch markings" frame is gone. It now holds the instance `1886:21522` plus "Formation · 4-3-3" `1886:21529` (the 11 player cards); the pitch frame has no fill.
- New row in 05 (label `1887:21890`, captions at y 9586): 4-3-3 `1887:21527`, 4-2-3-1 `1887:21591`, 3-5-2 `1887:21655` (Gomez in for Díaz), 375 `1887:21737` and 360 `1887:21801` (instance rescaled, slots in proportion), spec `1887:21865`. Section 05 is now 10700 tall.
- Same instance (Grass hidden) in the My Journal line-up `377:863` (its image fill removed) and the New Phase 1 rate pitches `1704:21217` and `1704:21829` (their drawn boxes, six-yard boxes and circle removed).
- Prototype: `components/PitchField.tsx` in all three pitches; the Club Hub pitch keeps 390:656 (at least 600 tall) with rows at formation slots; `?formation=4-2-3-1` / `?formation=3-5-2`. Report `Dec 1-5.pdf`.

Pitch background options, D-45 (RAT-120, 1 Dec): "Pitch · field" is now a component set `1892:22545` (section 05, x 180, y 10460) with the property Background. Only the Grass layer differs between variants; every instance stays on Current until an option is approved.
- Variants:
  - Current `1886:21515`: #00195c → #0e1b2c (52%) → #00195c;
  - A · Navy throughout `1892:22518`: #00195c → #04113d → #00195c;
  - B · Mown stripes `1892:22525`: #001652 → #030f38 → #001652, plus five bands of white at 3%;
  - C · Floodlit centre `1892:22532`: radial #001a5e → #031247 → #020a2e.
- The D-44 row keeps an instance `1892:22546` where the master used to be.
- Comparison frames, with the label `1893:23712` at y 10340:
  - 4-3-3 · 390 ×4 and 3-5-2 · 390 ×4 at y 11270;
  - 4-3-3 · 375 ×4 and 3-5-2 · 360 ×4 at y 12034.
- Tokens and readability table `1893:23664` (x 2160, y 10460). Recommended: A. Section 05 is now 12900 tall.
- Prototype review link `?pitch=a|b|c` on the Club Hub line-up (`data-bg`). Report `Dec 1-6.pdf`.

Navy background (25 Nov): the variable `surface/page` (`22:13560`) is #030B2C instead of black, which recolours the 67 My Journal and story frames bound to it. 240 icon vectors that used the same token were set to plain black first. Six header gradient stops in section 08 now end in navy.

Removed 23 Nov: an exact duplicate of the two-runs row (`965:*`, frames and labels stacked on the originals) and the old row headings (their notes are now in the note boxes).

Handoff & checks band (27 Nov, D-09 / D-10 / D-11). The section is now 18400 tall. The band starts at y 14420, x 970:
- Heading `1536:17242` and subline `1536:17243`.
- D-11 card map `1536:17244` (x 970, 5300 wide): every card in story order with key, rule, timing, Figma frame and prototype link, then the 5 open questions. Same rows as `Nov 27-12.pdf`.
- D-10 accessibility board `1536:17726` (x 6370).
- D-09 board `1536:17744` (x 8170).
- Red D-09 flag tags 56 above three frames: 02 Clear standout `1536:17753`, 05 Manager `1536:17755`, 01 Rating reveal `1536:17757`.

D-10 changes in the story frames:
- The 48 unselected Your Patterns / Vs Fans tab labels are bound to `text/primary` instead of `text/secondary`.
- Chapter overlay `856:13711`: a navy #020A1F 74% base, plus a radial glow from #FFE494 at 10% to navy 95% at 72%, shaped 90% × 55% at 50% / 45% (the prototype's CSS).
- Tap areas aren't drawn on the frames. The D-10 board gives each size.

### 29 Nov · D-34 to D-37 (client feedback, 28 Nov)

**D-34 · one R on every kit.** RATEM kit set `23:13641` (section 04):
- A new variant property, `Shirt number` (Shown / None).
- The L variants (`23:13635`, `67:14188`) lost the RATEM plate and wordmark. They now carry the M variant's R on the chest: a disc at r 3.9, a sky ring 0.7, and an R 5.4.
- New variants with Shirt number=None, where the S variant's centred R takes the number's place: L Outfield `1545:17244`, L Keeper `1545:17264`, M Outfield `1545:17277`, M Keeper `1545:17297`.
- The S variants are Shirt number=None.
- The set is a wrapping 4-column grid, with a component description.
- All 61 instances updated from the main component.
- The 25 captured kits in sections 08 and 10 (not instances) had their plate and wordmark replaced by an "R mark" ellipse and an "R" text (`1545:*`).
- No "RATEM" chest text is left in the file.

**D-35 · Who's Up, Who's Down.** The Fan Mood card `29:14009` is now the All view:
- Key `1551:17271`.
- Group · Warming up `1551:17272`, with Alexander-Arnold and Salah.
- Group · Cooling down `1551:17279`, with Núñez.
- Mac Allister and Van Dijk are steady, so they're no longer listed.

The D-35 states row in section 05 sits at y 5429, with label `1552:17233`. The section is now taller.
- All views: warming only `1552:17234`, cooling only `1552:17320`, nobody moving `1552:17368`.
- Player deep dives:
  - Alexander-Arnold, warming up: `1552:17416`
  - Núñez, cooling down: `1552:17537`
  - Van Dijk, steady: `1552:17658`
  - Gakpo, too few recent matches: `1552:17778`
  - Elliott, too early to call: `1552:17893`
  - Chiesa, not rated yet: `1552:18008`
- Prototype links: `/club-hub/insights/fan-mood?shift=up|down|none` and `?player=<short name>`.

**D-36 · the chase.** THE CHASE is rebuilt as contender rows (no leader row, no pips or bars) in every race card:
- Default `1211:15899`
- Overview after rating `1211:16005`
- Leader state `1210:15578`
- Tie `1210:15785`, with 3 contenders and the note
- Final `1210:16081` (inside `1210:16009`)
- Big gap `1308:16266`, with Mac Allister's "Last awarded —"

Each row has:
- the M kit instance at 30;
- the full name, with the ▲ 2nd tag on the mover;
- "Last awarded vs Inter · 1 Mar" (non-breaking spaces keep the opponent and date together);
- the count and an "N behind" pill.

A new state, no chase yet, is `1548:17614` at (1040, 2908). The big-gap label `1308:16429` has a note about it.

**D-37 · lead banner glare.** A comparison board, `1555:17415` at (180, 6315) in section 05:
- Current, A (sheen at 35% with a 10 layer blur) and B (no sheen).
- At 332 with "Salah leads by 1", and at 302 with "Alexander-Arnold leads by 12".

The banners are `29:13816`, `1519:16621`, `1519:16786`, `1519:16956`, `1519:17152`, `1519:17317` and `1294:16312`.

**Decided 30 Nov: the client chose A.** Every banner's "Gold sheen" layer is now "Gold sheen · soft (D-37 A)": gold 7% → 1.4% with a layer blur of 10. The board is renamed "… (decided: A, 30 Nov)", with A labelled "(chosen)". In the prototype the soft sheen is the base `.race-banner::before`, and the `?glare` review switch is removed. Report: `Nov 30-2.pdf`. **Superseded the same day by D-39 (no glare at all), see below.** The comparison board `1555:17415` is no longer in the file.

### 30 Nov · D-38 to D-40 (client feedback, 30 Nov; Jira RAT-109 to RAT-111)

One report for all three: `Nov 30-7.pdf` (5 pages).

**D-38 · the main Club Hub header folds up on scroll.** New nested section "05c · Club Hub header states · D-38 (30 Nov)" `1751:18670` at (100, 7720) in section 05 (05 is now 9480 tall):
- Component "Club Hub pinned bar (D-38)" `1751:18671`: 390 × 48, #030B2C at 94% + background blur 12. It holds a crest 28 (`1751:18672`), the name in Barlow Condensed Bold Italic 22 (`1751:18673`), and a small Follow (`1751:18674`, an exposed Follow button instance, 32 tall).
- Frames (390 × 844, each a clipped clone of Club Hub Default `25:13555` scrolled up):
  - Expanded `1752:18687`
  - Collapsing (scrolled 66, bar at 50%) `1752:18992`
  - Collapsed · Overview `1752:19303`
  - Collapsed · Ratings `1752:19629`
  - Collapsed · Fixtures · Following `1752:19955`
  - In the collapsed frames the tabs are a clone of `25:13596`, pinned at y 48 with blur 10 and a shadow, and the active tab moves.
- Bar states strip at x 2620: Follow, Pending, Following, a long name at 390 (21), and a long name at 360 with Following (16). The last one, `1753:20276`, has the shield fallback `1751:18719` on top of an empty crest slot.
- Handoff note `1753:20284`.
- Figma numbers: name bottom 110, so the bar shows after 62. 48 + 71 = 119 pinned, was 290.
- Prototype: `PinnedBar` in `components/ClubHub.tsx` uses the shared `useCollapsingHeader` (it now finds `.club-name` too). Tabs stick at 48, sections land at 129, and Overview scrolls to the top. A long-name review link: `/club-hub?club=long`.

**D-39 · no glare on the lead banner.** The "Gold sheen · soft (D-37 A)" layer is deleted from all 7 banners above. They're renamed "Leader banner · no glare (D-39)", and nothing named "Gold sheen" is left. The corner glow and the gold rule stay. Texts updated: Start here `1608:17949`; open question `1610:17919` / `1610:17920`. Prototype: `.race-banner::before` is the radial corner glow only.

**D-40 · Who's Up shows the top three per group.**
- Row in section 05 at y 6405 under the D-35 states, with label `1751:18659` at y 6295:
  - Default, 10 + 4 `1748:17910`
  - Warming up open `1748:18091`
  - Both open `1748:18387`
  - Exactly three each, no button `1748:18574`
- Handoff note `1751:18660`.
- The button is a "Show more (D-40)" / "Show less (D-40)" frame: 332 × 44, radius 14, violet 12% with a 32% inside line, Inter Bold 13 #D9CCFF, and a 12 × 8 chevron.
- Prototype: `SHIFT_TOP = 3` in `components/Insights.tsx`. Review links: `?shift=many` (10 + 4) and `?shift=three`.

Also synced: Start here `1608:17947` (D-40), `32:14025` (D-35 to D-40, 05b/05c), the new v11 card line `1753:20296` (D-38), and QA `1610:17938`.

### 30 Nov · Manager shirt, no circle (client)

The client's final tweak: no circle around the manager icon on the ratings board, and a bigger shirt, so the manager looks like the players. Report: `Nov 30-9.pdf`, the complete version. It replaces `Nov 30-8.pdf`, which missed the My Journal match list.

**Component.** "Manager shirt (30 Nov)" `1760:20309` is in section 04, in the RATEM kit row (holder `23:13630`). The row title is now "… · Manager shirt".
- 64 × 60, with the same silhouette, outline and shadow as the kit.
- A pale pinstriped dress shirt with a pointed collar, a chest pocket, and a RATEM-blue tie with sky stripes. No number and no R.
- Instances are sized with `rescale(size / 64)`, so the strokes scale too.

**It replaces every manager circle (33):**
- Phase 2, 19:
  - Club Hub Default `1760:20310` (was `27:13865`, a 👔 emoji in a navy circle; staging copied it);
  - the five D-38 05c frames;
  - the Journal All players sheet `1760:20508`, at 40. That row now has 12/12 padding, with the name shifted to line up with the players;
  - four records tiles, at 34;
  - the Rare moment card `1760:20673`, at 64;
  - the "Player by player" list in seven rated-match frames in 08 (e.g. `1767:20660` in Home / Default), at 22, the same as the kits there.
- New Phase 1, 14:
  - "Manager icon" in the rate flow: 45, or 50 in the guide;
  - "Manager" in the match and fans tables: 26.

The small inline tie next to the manager's name in match cards stays; it's a text icon.

**Prototype.** `ManagerShirt` in `components/ui.tsx` is used by:
- Club Hub `RatingRow` (44);
- the Journal sheet (40);
- records (34);
- the story record card (64);
- the Journal rated-match list (22);
- Phase 1 Rate (40, list + dugout);
- Phase 1 Match (26).

The `.coach-badge`, `.rec-coach`, `.sm-rec-coach`, `.jl-coach` and `.p1-mgr` styles are removed. The Manager vs Team medallions in Insights stay, because they pair the manager with the team.

### 29 Nov · One app style (Club Hub UI across the app) + new bottom bar

Report `Nov 30-1.pdf`. Club Hub's UI, not its flows, now applies everywhere. Green marks your ratings only; chrome (headers, tabs, buttons, cards, bottom bar) is Club Hub's navy and RATEM blue.

- **Bottom bar** component set `1566:17452` in 04 (row `1566:17415`): Open tab = Club Hub `1566:17418`, My Journal `1566:17435`. 390×110 with the navy fade; the 358×64 glass capsule sits 16 from the sides and 14 from the bottom; the open tab is a 113×52 blue pill with the section-tab glow. All 22 old navs were replaced by instances: Club Hub Default `1566:17453`, and in 08 `1566:17470` to `1566:17810` (one per screen, flush with the bottom or where the old nav sat on the longer home and drill-down frames).
- **14 Journal tab screens** (361, 359, 360, 363 ·781, 401:781, 459, 455, 456, 458, 464, 465, 470, 471, 472 ·798): the old green header was replaced by a clone of the Insights compact header `29:13785`, named "Header · Journal (Club Hub compact)" (`1567:17767`, `1567:17800`, `1567:17833`, `1567:17866`, `1567:17899`, `1567:17932`, `1567:17965`, `1567:17998`, `1567:18031`, `1567:18064`, `1567:18097`, `1567:18130`, `1567:18163`, `1567:18196`): Journal photo, the fan's photo in the crest spot (white 2 rim, blue glow), "My Journal", "Your ratings · N matches", and an "Updates pill" (glass, green dot). The tab strips are 6/6 with 38-tall tabs; the open tab is #074AFF with the Club Hub glow.
- **Home headers** `378:787`, `380:787`, `386:787`: navy overlay, rim-lit photo, "Your season" in Barlow Condensed Bold Italic 38 metallic with the underline, glass "Season pill", glass tiles with white figures, grey update line.
- **Sweep in 08 and 09:**
  - 14 Next buttons are `brand/chip`.
  - 3 sort chips are white with `text/on-light`.
  - 13 green Moments use the blue accent (#0B2FB8 / #3D7BFF, eyebrow `accent/blue`), and 3 split faces follow.
  - MOTM Profile rail tiles are gold.
  - 11 Takeaways take their card's accent.
  - 3 identity cards use the blue lead-card gradient.
  - The "Your insights" row is blue.
  - 19 "Player by player" toggles are white.
  - The 4 drill-down bars (454, 462, 461, 463) have a grey label and a Barlow Condensed Bold Italic 24 metallic title.
  - 7 early-state panels are blue.
  - `rating/you-*` is untouched.
- **Section 10:** 52 story close buttons and 102 story arrows are Club Hub glass (black 35%, blur 6, white 10% ring). The chapter colours stay.
- Section 08's subtitle `179:14335` now says green marks ratings only.

### 30 Nov · Figma ↔ prototype sync check

All 19 screens touched by the one-app-style round were compared side by side with the prototype in the same state: Club Hub Default, 3 Journal homes, 10 Journal tabs, the new-fan tab and 5 drill-downs.

Fixed in Figma:
- **MOTM Rating Range card.** Moved under MOTM Picks: `1045:15911` in `459:835` and `1045:15986` in `455:835`.
  - It had been sitting below the Next button.
  - The just-rated copy now reads 14 matches, "Usually 7.7–8.9", with a wider band.
- **Above or Below the Fans card.** Moved under Agreement: `1045:16061` in `361:819` and `1045:16296` in `359:819`.
- **Home fan photo.** Now 72, the crest size, with the crest glow ellipse behind it (`378:799`, `380:799`, `386:799`).
- **18 rated match cards in 08.**
  - The old "Insights ›" link is gone, so Player by player is full width.
  - The crest has the story ring: "Story ring · seen", white 20%, 1.5.
  - The just-rated Rapid Wien card in 380 has "Story ring · new" `1581:17776` and the crest hint `1581:17777` (cloned from `896:13697`). This matches the 23 Nov prototype.
- **Bottom bars.** Five had drifted 5–9px off the frame bottom after the header swap; they were re-anchored (361, 359, 360, 363, 456).

Fixed in the prototype:
- The Insights meta row now runs across the width, as drawn since D-33: the line on the left, the pill on the right.
- Ratings inside headlines stay inline ("7.0 is your most common rating", "+1.5 for a goal or assist").
- The drill-down "why" box is blue.

Known differences, left on purpose:
- Figma frames carry the 38 status bar.
- The just-rated swipe sets show the Live example cards.
- The mockup frames (363, 465) show every swipe card.
- Club Hub Default's match history is an older data state: Gladbach rated instead of Inter.

### 30 Nov · Boards 00–07 brought up to date

Every supporting board was checked against all decisions since 3 Nov. Each section was resized to fit its board.

**04 · Components**
- Match card set `27:13802`:
  - The "Match insights row" is removed from Full time and Full time · not rated (20 Nov rule).
  - The opponent's crest has a story ring: "Story ring · watched" `1603:17767` (Full time), "· fans' story" `1603:17768` (not rated), "· new" `1603:17769` (Rated · live).
  - The same change shows in Club Hub Default's card `27:14011` and the 06 long-names card. Club Hub Default lost 72px, so its bottom bar `1566:17453` was moved back to the frame bottom and pinned there (vertical MAX).
- The old Tab set (`23:13666`, no instances) is replaced by the **Section tabs** component `1603:17786`, built from Club Hub Default's pill. Its row is renamed "Player filter · Section tabs".
- Status badge, Delta, Player filter and State panel each share one TEXT property across their variants, so a set can only show one default label. They keep the property. Each now has an **"In use (property values)"** strip with the real labels: `1607:17890`, `1607:17901`, `1607:17909`, `1607:17917`.
- Copy changes:
  - The toast reads "Rating saved. Tap the glowing crest for your match story."
  - The error panel reads "Couldn't load matches".
  - The badge vocabulary no longer lists Upcoming.

**06 · States**
- Rated: the just-rated card from 10 (ring + hint), then the toast. "You're up to date" is gone.
- Player filter selected: the D-35 deep dive.
- Tie: the race banner + the race card tie state.
- Signed out: today's Rate card (Bundesliga skin) with "Sign in to rate" and the hint.
- Season ended: the final race card.
- Fixtures error: "Couldn't load matches".
- New cells: Who's Up · nobody moving `1605:18242`, race · no chase yet `1605:18263`, and a pointer to the Journal and post-match states `1605:18313`.

**03 · Foundations**
- Hex labels fixed: page `#030B2C`, positive `#FFD84D`, and the "green" accent is sky `#4FC3FF`.
- New: on-fan swatch `1607:17929`, the colour rule `1607:17933`, and a "Club name" type row `1607:17934` (Barlow Condensed Bold Italic, metallic).
- New: "App style (29 Nov)" heading `1607:17937` and text `1607:17938`.
- Imagery: floodlight.jpg (no longer used) is replaced by journal-home.jpg.

**00 · Start here**
- The scope covers My Journal and post-match.
- "Later decisions (4–29 Nov)" added, and the prototype routes updated.
- Iteration cards v7–v12 added (`1608:17912` …).
- Section table rows added for 08–10.

**01 · Workflow**
- Flows A–E match the current app. Flow A gets a fifth step, the crest opening the story.
- New flows: F · Open My Journal `1608:17988` and G · Watch the match story `1608:18007`.
- The handoff gate and the last loop step are updated.

**02 · Audit & IA**
- Card rows updated: D-35, D-36, fans-only Ratings by Position, Range question, Manager head to head; Above Manager Baseline is moved to My Journal.
- Club Hub structure and Insights tabs match the prototype.
- New "My Journal tabs" row plus a note.

**07 · QA**
- P2-PAT-01 is Pass and P2-BASE-01 is In review.
- A11Y and HO notes point at the D-09/D-10/D-11 boards in 10.
- New open questions:
  - the D-35, D-36 and D-37 rules;
  - Undo vs Phase 1 "final once submitted";
  - crests (answered).
- Limitations and the code map updated (Journal, stories, Shell, CollapsingHeader, journal/fanMatch data).

## Phase 2 (`0:1`), TechAhead originals

Named frames worth knowing. The page also has many unnamed "Frame" / "Free" frames, pasted screenshots and large backdrop rectangles.

| Frame | ID |
|---|---|
| My Journal - MOTM Profile - Free | `4:15558`, `4:25183` |
| My Journal - MOTM Profile - Paid | `4:16890` |
| My Journal - Rating Identity - Free | `4:17348`, `4:25509` |
| My Journal - Rating Vs Fans - Free | `4:17588` |
| My Journal - Manager & Team Tendencies - Free | `4:18050` |
| My Journal - Player Relationships - Free | `4:18364` |
| Rating Range for Other Players | `4:18631`, `4:18749`, `4:25743` |
| My Journal / Season journal | `4:25038` (row header `4:25034`) |
| Your Insights | `4:12701` |
| Agreement Score | `4:12892` |
| Biggest Disagreement | `4:13021` |
| Standout Player | `4:13114` |
| Rating Personality - Generous | `4:13219` |
| MOTM Match | `4:13296` |
| MOTM Insights Set 1 / Rating Insights Set 2 / Pattern Insights Set 3 | `4:14167` / `4:14442` / `4:14738` |
| Match Insights - Recap / Fan Comparison / Trends / Final Profile | `4:13500` / `4:13699` / `4:13872` / `4:14008` |
| Match Insights: Vs Fans - Match Consensus | `4:18880`, `4:23548` |
| Match Insights: Vs Fans - Where You Differed | `4:19221`, `4:23889` |
| Your pattern - Manager | `4:16675` |
| Your pattern - Player Tendencies | `4:16814` |
| Club Hub | `4:12285`, `4:24640` |
| See what fans think when you have not rated | `4:12245` |
| Leave a rating | `4:12397` |
| How To Earn Badges | `4:8680` |
| Article - Premium+ Card / Locked Card 1 | `4:9183` / `4:12594` |

## Phase 1 (`4:39482`), shipped app

Mostly 390-wide screens, with row-header frames (240–256 tall) naming each flow.

| Flow | Example frame IDs |
|---|---|
| Splash, onboarding (Onboarding 1–12), get started | `4:44643`, `4:50765`–`4:50801` |
| Log in, create account, forgot password, OTP | `4:44661`, `4:44710`, `4:44911`, `4:45071` |
| Select club, personal / profile details | `4:45019`, `4:44950`, `4:51618` |
| Home (several states) | `4:45131`, `4:45237`, `4:45429`, `4:53827` |
| See what fans think | `4:47367`, `4:47411`, `4:53230` |
| Club Hub | `4:47451`, `4:53308` |
| Public profile (same team / your team) | `4:47642`, `4:53587` |
| My Journal / Season journal | `4:48487`, `4:48620` |
| Search | `4:48859`–`4:49184` |
| My profile, edit profile, change password | `4:49309`, `4:51660`, `4:51687` |
| Notifications and empty states (no connection, no ratings, no results) | `4:49590`–`4:49731` |
| Settings, legal, help, devices, notifications, delete / export data, language | `4:49762`–`4:50188`, `4:51541`–`4:51598` |
| Leave a rating (plus Sections 1 and 2 with variants) | `4:50391`, `4:51890`, `4:52599` |
| Match: Sturm Graz Vs Inter | `4:50546`, `4:50607`, `4:50668` |
| Comment / action / likes bottom sheets, Player Ratings | `4:50942`–`4:51402`, `4:51466` |

Season MOTM Race full card (26 Nov, the mobile dev's note), in "P2 / Insights / MOTM Race / Mobile / Default" `29:13784` (moment `29:13809`, now 903 tall, hugs):
- Context `29:13815` reads "Fan MOTM awards · 2025/26 · after 16 rated fixtures".
- The answer frame `29:13816` is now the blue-and-gold "Leader banner": a crown medal, "leads by 1" in gold, and a gold sheen, glow and rule.
- The podium `29:13819` sits in "Race stage" `1294:16262`, with "Stage lights" `1294:16265` behind it (PodiumLights art with a top-fade mask, out to the card edges).
- The steps follow the rank (gold 200, silver 160, bronze 140) with metal fills and medals. Salah's kit has a halo and the gold step has a sheen.
- The tie state `31:14031` (States board) uses the same banner (`1294:16312`).
- Prototype: `/club-hub/insights/race` (tie: `?racetie=1`).

Rating open card (26 Nov, the mobile dev's note), `25:13607` on Club Hub Default `25:13555`:
- A "Competition" row: the league icon stand-in plus the name.
- Crests are 54 on 74px "Crest plate"s.
- A "Result" block: the score at 66 with the dash dimmed, plus a "Full time" pill.
- The CTA is detached from Button as "Button · Rate CTA (gradient, glow)" `1298:16268`, with a star and a sheen.
- "Competition art · league" sits behind (absolute, scaled to the card).

Skins row in section 05, at y 2300 with label `1298:16520` at y 2200:
- league `1298:16289` (x 2700)
- Europe `1298:16361` (x 3100)
- cup `1298:16446` (x 3500)

The art and icons come from `components/CompetitionSkin.tsx`. The icons stand in for each competition's own logo, which comes from the match data.

Prototype: `/club-hub` (review `?comp=ucl` / `?comp=cup`).

Season MOTM Race card, big gap (26 Nov, the mobile dev's question about 15 vs 5): the chase strip keeps one pip per award up to 8 and switches to a proportional bar above that.
- New card "Featured · Season MOTM Race · v2 · big gap (bar)" `1308:16266` in section 05 at x 550, y 2840 (under the leader state), with label `1308:16428` at y 2740 that spells out the rule.
- Salah 15, Van Dijk 5, badge "10 behind". Each lane's pips frame is now "Bar · proportional (over 8 awards)" (`1308:16330`, `1308:16344`, 116 × 10): the leader's full gold bar with a glow, the chaser's light bar at 5/15, a dashed gold gap slot 4 after it, and 2px notches every 5 awards inside a bar. The number column is 26 wide for two-digit totals.
- The states label `1211:16113` now says pips go up to 8.
Prototype: `/club-hub?racegap=1` (review switch Season MOTM Race > Big gap). The full race page uses the same sample, after 30 rated fixtures.

Club identity in the headers (26 Nov, the mobile dev's note): the crest has no circle, is bigger (64) and has a soft blue glow; the club name is metallic white with a thin glowing blue-to-violet underline.
- Club Hub Default `25:13555`: crest frame `25:13577` ("Club crest · no circle, soft glow", glow ellipse `1311:16320` behind, crest `25:13578` with a blue glow + drop shadow); the name `25:13580` has a chrome gradient fill; "Name + underline" `1311:16321` holds the name and the underline `1311:16322`. The row gap is 12 (was 14).
- The same on all 7 Insights headers: MOTM Race `29:13784`, Fan Mood `29:13916`, Players `30:13850`, Matches `30:13973`, Manager `30:14063`, Manager vs Team level `1168:15546` and manager higher `1179:15562`. Each has its crest frame renamed, a glow ellipse, and a "Name + underline" wrapper (the header is 8 taller).
- The My Journal header keeps its round avatar (the fan's photo).
Header identity, second pass (26 Nov pm, closer to the mobile dev's mock):
- Crest 72 with a white rim light and a stronger blue glow (glow ellipse 116 at -22).
- Name in Barlow Condensed Bold Italic 38 with a deeper chrome band. Underline 3 tall, blue → hot white centre → violet, with three glows.
- Club Hub Default only:
  - Follow now sits beside the name in "Name row · name + Follow" `1316:16320`.
  - The season line is in "Season pill" `1316:16321` (dark glass, Inter Semi Bold 12.5) under both.
  - The photo overlay `25:13558` is lighter so the floodlights come through.
- In the prototype the name fits on one line (38 down to 26) for the wider Following / pending buttons and long club names, then wraps.

Club Hub match card line-up, 26 Nov pm:
- The team now attacks up the pitch, like the Journal line-up. Díaz is on top and Alisson at the bottom, and the rows are mirrored (Salah and Trent on the right).
- Pitch kits are 40 (were 34), on 76 × 85 cards. The pitch `1267:15971` is 656 tall and its markings were moved to match.
- The bench `1267:16248` uses the same card with a 32 kit, three a row with 8 gaps: Kelleher (keeper kit, 62), Gomez 2, Tsimikas 21, Endo 3, Elliott 19, Jones 17, Jota 20, Gakpo 18, Chiesa 14.
- The open card `1267:15876` is now 1368 tall.

D-28, 27 Nov (prototype and Figma):
- Club Hub match card line-up `1267:15876`: all 20 player cards (11 on the pitch `1267:15971`, 9 on the bench `1267:16248`) have no fill now. The kit instances got two drop shadows (a cool glow with radius 7 at 32%, and a shadow 0/6 with radius 8 at 55%), and the names got text shadows (0/1 radius 3 at 90%, plus radius 8 at 55%), the same as the My Journal line-up.
- Club Hub race card, all six copies: Default `1211:15899`, Nothing to rate `1211:16005`, and the states leader `1210:15578`, tie `1210:15785`, final `1210:16009` and big gap `1308:16266`.
  - The scene is renamed "Race scene · stadium, gold halo" and keeps only the violet vector, the Stand (without its crowd dots) and the Gold halo. Floodlight beams, Floodlight, Crown and Sparks were deleted.
  - The eyebrow row is renamed "Eyebrow" and has lost its crown icon.
- Insights race card `29:13784`:
  - The Leader banner `29:13816` and the tie banner `1294:16312` on the States board have no Crown medal. Their padding is 13/18/14/18 and Copy fills the width.
  - The leader's crown `29:13833` was deleted.
  - Race stage `1294:16262` has a top padding of 16 (was 40) and is 268 tall (was 302).
  - Stage lights art `1294:16267` keeps Haze, Stand (without its dots) and Floor glow. The beams, spot, rigs and sparks were deleted, and the art sits at y −31.
- The states label `1211:16113` was rewritten to match.

Club Hub polish from the test build, 27 Nov (prototype and Figma):
- RATEM kit component `23:13641`, L and M variants for outfield and keeper:
  - L: the chest badge is centred on the shirt and smaller. Badge shape 12.8 × 5.2 at 25.6/11.2, text 3.8.
  - M: the R roundel is centred, 7.8 at 28.1/10.7, text 5.4.
  - S doesn't change.
- Club Hub race card, all six copies (`1211:15899`, `1211:16005`, `1210:15578`, `1210:15785`, `1210:16009`, `1308:16266`):
  - Each lane is now kit + "Body". Body holds "Name + count" (full name, wrapping, with the ▲ tag, and the count on the right) and, under it, the pips or bar at full width (10 tall, 5 gaps).
  - Full names: Mohamed Salah, Virgil van Dijk.
  - The gap and Level badges are a 26 tall pill with 0/11 padding, centred on the label line. The ring effect is gone; there's one soft shadow.
  - The chase box has 10 gaps and the cards hug their height (leader card 404).
- The race tile title in the Fanbase insights rail (`70:14224` Default, `70:14229` Nothing to rate) is set as "Season / MOTM Race" on two lines. It was one line, 126 wide in a 120 space.
- Follow-up, the same day: the change is now applied across the whole New Phase 2 page, not only in Club Hub.
  - Kits brought in from the prototype (frames named "Kit", not instances) in sections 08, 09 and 10 got the same chest logo: 25 L badges and 55 M roundels, each scaled to its kit and set in the kit's own coordinates (some kits are tilted). The 164 S kits don't change.
  - Player filter component `23:13659`: both variants hug their label, with no truncation.
  - States board example `31:13998` now shows "Alexander-Arnold" in full, and the card title next to it fills and wraps.
  - Fixture labels in narrow columns ("vs Chels…") still truncate on purpose. They're not player names.
  - The page copy "New Phase 2 - 1" (`1356:2890`) has its own copy of every component and was left as it was.
- The Insights race podium columns (`29:13820`, `29:13832`, `29:13846`) are now set to "first on top", so each kit sits over the top of its block like in the prototype. The leader's Halo was moved to the end of the list so it stays underneath. These were the only kit-over-block overlaps in the file.

Team crests, 27 Nov (prototype and Figma):
- No circle behind any team crest.
  - The 8 "Crest plate" frames on the Rating open cards (Default plus the Bundesliga, Champions League and ÖFB Cup skins) are now "Crest · no plate (27 Nov)". They have no fill, stroke or radius and hug a 72 crest (was 54 on a 74 disc).
- All other crests are about 15% bigger, 123 nodes:
  - fixture rows 24 → 28, including the 6 Match card component variants `27:13802`;
  - story header 26 → 30;
  - My Journal lists 28 → 32 and entry 30 → 36;
  - small inline crest 14 → 16;
  - Manager trend placeholders 22 → 26;
  - States board 38 → 44.
- The 9 story rings are 10 bigger than their crest and re-centred on it.
- No crowns left anywhere, 27 Nov: following on from D-28, the crowns on the My Journal MOTM Picks podium (`459:933`, `455:933`, `465:933` in 08) and on the fans' MOTM vote story card (`402:847` in 10) were removed. The gold shapes still in the file are the record medals (a star on a medal), not crowns.

D-29 / RAT-68, 27 Nov (prototype and Figma): fan ratings in the rankings are bold yellow numbers.
- New component "Fan rating · number" `1479:16469`, in "Row · Rating pill" on the Components board:
  - Barlow Condensed Bold 26 in #FFE494, right-aligned in a 46 column;
  - a Value text property `Value#1479:1`.
- Club Hub Default, "Ratings · fans only" table `27:13860`:
  - the 3 Rating pill instances are swapped for it (7.6, 8.1, 7.8);
  - the "Fans" header `27:13864` is right-aligned;
  - rows have 14/14 padding and 14 gaps, and names fill and wrap.
- Insights › Players › Ratings by Position `30:13884`: the 3 pills are swapped (7.1, 7.0, 7.3), and the header's right edge matches.
- The Rating pill component itself is unchanged: match cards still use it.
- My Journal's You vs Fans rows keep their pills.

No rating circles anywhere, 27 Nov (client + team, prototype and Figma): every rating is just the number, bold, fan yellow for the fans and green for you.
- Components board, "Row · Rating pill" `23:13615`:
  - Rating pill `23:13626` (Who=You `23:13621`, Who=Fans `23:13625`) and Fans pending `61:14314` have no fill, outline or radius: a 10 caption over a Barlow Condensed Bold 26 number, hugging. The ? is at 50%.
  - New "Your rating · number" `1493:16437` next to "Fan rating · number", bound to `rating/you-text`.
  - This replaces the D-29 note above that match cards keep the pill and You vs Fans keeps its pills.
- About 430 captured rating frames across 05, 06, 08 and 10 were stripped in place (no fill, stroke, radius or star; the cup stays on MOTM):
  - match card and Journal match-row pills: caption + 24 number;
  - Journal list rows with a You / Fans header (the 40x52 pills): caption hidden, number only;
  - line-up pitch numbers: 15 with a soft shadow; line-up list view: 19; manager row: 18; paired You / Fans numbers have an 8 gap;
  - Where You Differ numbers: 20; Your Ratings by Position: 24;
  - Fanbase Mood and Manager Rating Trend chart values (`29:13962` strip): 20, with a navy outside stroke so the median line stops at each number; the latest Fan Mood value `29:14003` is sky 24 with a glow.
- Not changed: W/D/L, Live, Final, Highest chips; Widest Range low/high chips; How You Rate score chips; rank badges; MOTM count chips; the Fan Mood ring gauge.

Club Hub MOTM by Position, 27 Nov (Michel's idea, Warren's spec): the swipe behind Ratings by Position.
- Players screen `30:13850`: "Swipe set head · By position" `1496:16437` (1 / 2) above Ratings by Position, "Swipe dots · 1 of 2" `1496:16445` under it. The screen grew to 1374.
- New frame `1496:16551` "P2 / Insights / Players · By position, card 2 of 2 (MOTM by Position)" in 05 at x1490 y3000, label `1496:16563` above it:
  - head `1496:16552` (2 / 2), card "Moment · MOTM by Position" `1496:16448`, dots `1496:16560`;
  - rows `1496:16498` are the Journal card's rows in fan colours: counts `rating/fan-text`, bars `rating/fan-line`, Attack (most) with the gold 14% fill and 3px gold left edge like the Highest row.

D-30 / RAT-70, 27 Nov (prototype and Figma):
- Insights header crest: the five Insights screens in 05 already had the frameless crest from D-27 ("Club crest · no circle, rim light", 72 with glow). Staging was behind.
  - Prototype: both headers use `TeamLogo` (no crest asset → shield with initials, with the same rim light and glow) and the shared `useFitName` (a long name goes from 38 to 26 on one line, then wraps).
- Race podium: "Spotlight · first place only" `1504:16437` (Beam `1504:16438`, Core `1504:16439`, Pool `1504:16440`) in the lights art `1294:16267` of Insights MOTM Race `29:13784`.
  - Prototype: when first place is tied, the one light is centred and widened over the tied steps.
- Handoff note frame `1507:16545` in 05 under the MOTM Race screen. It says the single spotlight replaces the D-28 "all spotlights removed" note.
- States board: the crown emoji is gone from the season-ended eyebrow `123:14372`.

D-31 / RAT-71, 27 Nov (prototype and Figma), Club Hub Overview Fanbase insights rail (`27:13808` in Default and `62:14253` in Nothing to rate):
- Every tile is 187 tall, like the prototype (was 168).
- The Who's Up label reads "Who's Up,⏎Who's Down" (`27:13819`, `62:14264`).
- The Most Divisive art slot (`27:13825`, `62:14270`) holds a clone of the race tile's "RATEM kit · leader" instance with 66 (`1505:13573`, `1505:13610`). The name is 24 at 94%, with a 4 gap.
- Handoff frame `1506:16473` in 05 at x2900 y1040, with its label `1506:16604`: every tile in a grid, plus a 360 rail viewport `1506:16504`.

D-33 / RAT-73, 27 Nov (prototype and Figma): compact Insights header plus a collapsing pinned bar.
- All five Insights screens in 05 (`29:13784`, `29:13916`, `30:13850`, `30:13973`, `30:14063`):
  - The header is 190 → 151 and the tabs 71 → 58 (261 → 209).
  - Header padding is 6/16/10/16 with a 4 gap. Back is 40.
  - The Insights pill gains a "Season" text, "· 2025/26".
  - The crest is 60 (glow 96 at −18) and the name 34. The title row no longer clips.
  - The update line ("Updated after vs Inter, 1 Mar") and the Next update pill sit in "Meta row · update line + countdown (one row)" (e.g. `1517:13556`), space-between.
  - Tabs: 38 tall, 6/6 padding.
- New section "05b · Insights header states · D-33 (27 Nov)" `1519:16545` at x9898 y3921:
  - component "Insights pinned bar (D-33)" `1519:16546` (48: back 36 and the club name at 22);
  - frames Expanded `1519:16553`, Collapsing (bar at 50%, scrolled 66) `1519:16718`, Collapsed `1519:16888` (390 × 844);
  - Small iPhone expanded `1519:17084` and collapsed `1519:17249` (375 × 667);
  - handoff note `1520:17242`.

**3 Dec · Edit ratings until the window closes** (product decision; report `Dec 3-2.pdf`). New Phase 1 page `1591:7384`.
- **Section 04, new row at y 12520** (labels at 12396), sized like the rest of the row (439 wide, K 1.1257):
  - Submitted · editable `2080:24274`;
  - Edit ratings · list `2079:23982` (Konaté 7.0 → 6.4 shows "was 7.0", Salah open at 9.0);
  - Edit ratings · pitch `2081:24462` (changed chips get a green edge);
  - Check your changes (sheet) `2083:24650`;
  - Changes saved (sheet) `2083:25317`;
  - Ratings final · window closed `2081:24320`.
- **Ratings saved (sheet) `1661:16211`:** the fans-so-far block is now the "you can still edit" note, with the buttons Done + Edit ratings.
- **Home match card set `1921:22502`, State=Rated:**
  - "Editable for 23h 15m";
  - You + Your MOTM only;
  - the note "The fans' numbers show when the window closes";
  - Edit ratings (glass secondary, with the pencil).
- **Section 05:**
  - new frame Match / Rated · window open `2084:26314` (your ratings only, a "fans wait" card, Edit ratings);
  - the existing match and fans "rated" frames are now the after-the-window state ("final", "24% of fans").
- **Copy:** every "final once you submit" line is updated (rate screens, rules sheet, check sheet, Start here, before-you-rate gate).
- **Prototype:**
  - `/rate?rated=1` · `?edit=1` · `?edit=1&changed=1` · `?edit=1&sheet=review|saved` · `?rated=1&window=closed`;
  - `/home?cards=rated`;
  - `/match?rated=1`, `/fans?rated=1` (`&window=closed` for the final state).
- **Open:** whether My Journal and Club Hub should also hide the fans' numbers for a just-rated match. They show them as "Live" today.

7 Dec · Journal toggle position and bigger DNA art (D-55, RAT-145). **New file from today:** RATEM TEAM `PhKqWGFPeeAB8Smq7Bx6e2`, Phase 2 page `1:2`. The IDs below are in that file.
- **Switch position:** in Home Default `1:76520` the switch now sits under Your season insights.
  - It moved into a new wrapper "View switch + Your player ratings" (`26:43598`), item spacing 22.
- **Screens are deduplicated:** Default `1:76520` is the only full Journal home. After rating and v Fans now show only their changed parts, as 390 crops with a caption each:
  - After rating `51:44591`: top of the page `51:44038` and the new first rated match `51:44589`.
  - v Fans `51:45632`: insights, switch and player ratings `51:45048`, and the first rated matches `51:45630`.
  - The old full frames `1:78149` and `1:89597` were removed. Nothing linked to them.
- **Same rule across both pages (7 Dec):** a state that changes under about two thirds of its base screen keeps only its changed blocks. Frame IDs are kept; each label ends "Only the parts that differ from …".
  - Phase 1 `0:1`, section 04: Early record `8:31723` (header, record, noticed), Window closing `8:31841`, Nothing open `8:31949`, All caught up `8:32057` (match cards and record), and Match cards Two open `8:32972`, Open + upcoming `8:33080`, Live + upcoming `8:33188` (match cards only). The base is Home · rating open `8:29225`.
  - Phase 2: Who's Up Warming up open `1:70580` (just that group, caption `59:43598`); MOTM Profile early season `1:85224` (just Your big calls).
  - Kept full on purpose:
    - states that change most of the screen: Live insights, drill-downs, Rate edit, the Rated match set, Compare states, New fan home;
    - single-viewport header and story cards and the section 10 flow;
    - sheets.
  - Order: insights → switch → player ratings.
- **DNA art:** every "Art · fan DNA (Rating Identity)" is now 68 × 92 (was 46 × 62).
  - It sits in the same 120 × 62 slot, centred, with clipping off, so the tiles keep their size.
  - The old gauge art on three empty-state Rating Identity tiles was replaced with DNA art at 40%: `26:43601` (New fan home), `26:43637` and `26:43673` (the every-tile board `1:83881`).
- **Spec board** `27:43598`, "Toggle position and DNA art · spec", is in section 08 at x 4980, y 619. Section 08 is now 6392 wide.
  - It shows only the switch area `51:46246` (insights, switch and the top of player ratings) and the v Fans switch `51:46261`, plus the layout rules. There is no before copy in Figma; the before shots are in the PDF only.
- **Prototype:**
  - `components/Journal.tsx` (JournalHome order, `DnaArt size={68}`);
  - CSS in `app/globals.css`, in the D-55 block.
- Report `Dec 7-1.pdf`.

### 7 Dec · Goal Contributions in Your Big Calls (RATEM TEAM file)

- **Heads-up:** every Phase 2 section in the RATEM TEAM file now has `67:xxxx` IDs (section 08 = `67:53804`). The section/frame IDs above for Phase 2 are stale; component mains kept their IDs.
- **Main `1:91974`** (Big Calls goal card): Premium badge, title "Goal Contributions in Your Big Calls", data-driven headline + support line (3 of 9 example), pairs "When You Disagreed" / "When You Agreed".
- **Main `1:92810`** (Goal Contributions, Rating Identity): You/Fans labels under each number and under the two differences.
- Free MOTM Profile screens show "1 of 3" / "2 of 3"; flow 06 frame `67:61233` marked Premium; Premium teaser lists two MOTM cards; Phase 1 RATEM noticed uses the new name.
- **Spec board** `71:42554` "Goal Contributions in Your Big Calls · spec" in section 08 at x 4980, y 1951 (now 2112 tall): six case cards "Copy cases · cards" `79:42577` (answer + pairs only, detached crops), copy cases (none / fewer / half / more / all / no agreed), free vs Premium, changed parts only.
- **Prototype:** `bigCallsGACopy()` + `?gacase=` in `components/Journal.tsx`; card only in the set when `?plan=premium`; CSS in the D-56 block of `app/globals.css`.
- Report `Dec 7-3.pdf`.

### 7 Dec · Your MOTM, deeper is Premium, eligible cards only (RATEM TEAM file)

- **Flow** (section 08, MOTM Profile): `67:60871` (10 Wins and Losses · 1 of 3 · Premium), `67:60887` (11 Independence · 2 of 3 · Premium), `67:60807` (12 Home or Away · 3 of 3 · Premium).
  - Each set head has a Premium badge instance (main `1:66895`).
  - Footers swapped to Set footer `Steps=3` (12 had 4, 10/11 had 2), with the right step lit and the Next labels restored.
  - "(later)" dropped from the inner card frame names.
- **Spec board** `81:42562` "Your MOTM, deeper · spec" in section 08 at x 4980, y 4143 (under the Goal Contributions board).
  - Card counts row `81:42788`: 0 cards, 1 card (Home or Away alone, no counter or footer, with a quiet line), 2 cards (1 of 2, Steps=2, Next Home or Away).
  - States row `81:42984`: Loading, Error, Free fan (teaser).
  - Rules: scope, order, the three eligibility tests, no slot, return, backend.
- **Teasers** `80:42615` (Goal Contributions board) and `80:42634` (MOTM detail board): detached, now "More on your MOTM" with a third item, Your MOTM, deeper.
- **Scope row** `67:65951` now reads "Premium · whole section".
- **Prototype:**
  - `MotmDeeper` in `components/Journal.tsx`, plus `deeperEligible` / `DEEPER` in `lib/journal.ts`.
  - It only shows with `?plan=premium`.
  - Review links: `?deeper=0..3` and `?deeperStatus=loading|error`.
- Report `Dec 7-4.pdf`.

### 7 Dec · Your MOTM, deeper: client answers (RATEM TEAM file)

- **Spec board** `81:42562` is now 2406 tall.
  - 0 cards (`81:42868`): the empty set mock is gone; a dashed "No section here" placeholder `103:42787` instead.
  - Free fan (`81:43108`): caption `103:42789` + a second teaser `103:42790` without the Your MOTM, deeper item.
  - Rules: Independence 4+, Home or Away 2+ and 2+, nothing qualifies = no section, eligibility sent for every fan.
- **MOTM detail board**: free teaser state `67:66148` lost its "Proposal · pending" tag; rule `67:66224` now says free fans get the teaser for what they qualify for.
- **Goal Contributions board** note `71:43991` and scope row text `67:65954` updated the same way.
- **Prototype:** `DEEPER_MIN` in `lib/journal.ts`; `useDeeperKeys` and the gated `PremiumMotmTeaser` in `components/Journal.tsx` (free = `plan` hidden or teaser).
- Report `Dec 7-5.pdf`.

### 8 Dec · Where You Differ curated, Strongly Disagreed total vs shown (RATEM TEAM file)

- **Main components** (section 08 card library, every instance and flow follows):
  - Where You Differ `1:93734` (Default `1:93735`, Live `1:93851`): answer line adds "over 11 matches", Summary row ("2 of 6 players more than 0.3 apart · ↓ 2 lower"), list renamed "players over 0.3 apart" with only Núñez and Alexander-Arnold (Higher/Lower · N matches under each name), list toggle replaced by a "Level with the fans" panel.
  - When You Strongly Disagreed `1:93970` (Default `1:93971`, Premium `1:94057`): rows biggest gap first (Núñez first), "Count · total vs shown" row (All 5 · Biggest gap first).
- **Spec board** `112:42633` "Where You Differ + Strongly Disagreed · spec" at x 4980, y 6669 (under the Your MOTM, deeper board), 1762 wide.
  - Differ row `112:42637`: two players differ, nobody differs, equal gaps.
  - Strong row `112:43222`: up to 5, more than 5 · preview, more than 5 · open (16 rows, Show less), none.
  - Rules: differ list, differ order, level, strong preview, see all, counts, return, backend.
- Section 08 `67:53804` widened to 6822 to hold the board (89 px gap to section 09).
- **Prototype:** `WhereYouDiffer` / `StrongDisagree` in `components/Journal.tsx`; `STRONG_PREVIEW`, `STRONG_EXAMPLE` in `lib/journal.ts`. Review links `?diffs=none|tie|many`, `?strongn=0|3|5|16`, `&strong=all`.
- Report `Dec 8-1.pdf`.
- **8 Dec pm update (report `Dec 8-4.pdf`):**
  - Board row **Widths · 360 and 375** `164:44336` (title `164:44335`): Differ instances `164:44444` (328) / `164:44654` (343), Strong copies `164:44864` / `164:45066`.
  - Mains reflow: one-column GRID tracks FIXED 322 → FLEX and FIXED rows → HUG (`1:93745`, `1:93753`, `1:93861`, `1:93869`); names, opponents and the answer line FILL + wrap; dates and "N matches" use a non-breaking space; Differ rows gap 10 → 8, Delta 46 → 40.
  - Strong copies on the board: "Tap chevron" (absolute) pinned right 9 + centred.
  - **Handoff** block `167:44753` / `167:44754` at the end of the board (11 rows). Rule rows renamed "Rule · …".
  - Board is now 4682 tall; the Standout board `114:43400` (y 11471) and Home records board `117:44035` (y 13664) moved down 1761.
  - Prototype: `.keep` (nowrap) on the Strong date and the Differ "N matches".

### 8 Dec · Standout Factor explained, Wins and Losses sample states (RATEM TEAM file)

- **Main component** Your Standout Factor `1:92258` (Default `1:92259`, Live `1:92297`): number boxes are vertical stacks with a "What it compares" caption, the verdict is Michel's wording, and a "What the numbers mean" panel (`113:43366` / `113:43375`) holds one read line per side.
- Your MOTM in Wins and Losses `1:92338` is unchanged (it is the both-qualify state).
- **Spec board** `114:43400` "Standout Factor + MOTM in Wins and Losses · spec" at x 4980, y 9710 (under the D-58 board).
  - Standout row `114:43404`: both positive (instance), fans negative, level (0.0), you negative (detached).
  - Wins and Losses row: both meet the minimum (instance), one side short (detached, losses dimmed + "Needs 2+ to compare"), in the Premium set (two waiting lines).
  - Copy and rules: eight rows (copy matrix, headline, ⓘ, Wins and Losses, set line).
- **Prototype:** `MotmStandout`, `standoutRead`, `MotmWinsLosses`, `useWlCounts`, `useDeeperWaiting` in `components/Journal.tsx`. Review links `?standout=fansneg|zero|youneg|fansmore`, `?wl=one|card`, `?info=standout`.
- Report `Dec 8-2.pdf`.

### 8 Dec · Home highest/lowest rating + one neutral rating gap (RATEM TEAM file)

- **Phase 1 (page 0:1), section 04:** every Home season card (`8:29284`, `8:29651`, `8:31692`, `8:31782`, `8:32116`, `8:33355`, `8:33459`) lost the Highest rated tile. Rated + Avg rating now fill the row, and a "Records" box holds two **Rating record row** instances (highest, lowest). The starter cards' preview now reads "Highest & lowest · From your first match".
- **Component** Rating record row `115:16108` (Phase 1, section 02, x 1720 y 1400): kit, Label / Player / Where / Rating text properties, chevron. Instances are rescaled ×1.127 inside the Home frames.
- Section 04: everything under `8:33296` in its column moved down 300 to make room.
- **Phase 2 (page 1:2):** the Rating gap set `1:66795` now has **Tone = Neutral | Emphasis**.
  - Neutral is bound to the colour variable **Rating gap/Neutral** `VariableID:115:44081` (#B4C1E6, Colours collection).
  - Emphasis keeps the old green/coral and is used only inside Where You Differ `1:93734`, Strongly Disagreed `1:93970` and the Núñez player sheet `67:57307`.
- **Story cards:** the deltas on Agreement, Same weakest link and The manager vs the fans (`67:71564`, `67:73196`, `67:73350`, `67:74599`) are bound to the same token.
- **Spec board** `117:44035` "Home records + neutral rating gap" in section 08 at x 4980, y 11903 (under the D-59 board).
  - Home states: season, one match, same number, long names at 360.
  - Gap examples: Neutral, Emphasis and the token.
  - Eight rules.
- **Prototype:**
  - `ratingRecords` in `lib/journal.ts`; the mci-away line-up tweak keeps the low at Alexander-Arnold 3.5.
  - `SeasonCard` / `RecordRow` in `components/p1/Home.tsx`, with review links `?records=same|long`.
  - `drillFocus` `home:high|low` in `components/Journal.tsx`.
  - `RatingGap emphasis` / `Delta gap` in `components/ui.tsx`.
  - `--gap-neutral` in `app/globals.css`.
- Report `Dec 8-3.pdf`.

### 8 Dec · Sync pass after D-60

- **Phase 2:** captured frames whose You − Fans gaps were plain text (not Rating gap instances) now use the neutral token, and signed gaps became arrows:
  - Journal home `67:54453`
  - All players sheets `67:55734`, `67:61308`
  - line-up views `67:54189`, `67:61686`
  - boards `67:66332`, `67:67570`, `67:66815`
- **Phase 1:** the match page `8:35663` and its sheet backdrops (`8:36239`, `8:36443`, `8:36648`, `8:36849`, `8:37085`) and "You vs a fan" `8:36043` got:
  - arrow gaps ("=" when level)
  - the neutral token
  - a Diogo Jota sub row, as in the prototype
  - the "11 of 13" line
- The outdated "Highest rated" note `8:32173` was rewritten.
- **Prototype:** the Phase 1 match tables use full names and arrow gaps (`components/p1/Match.tsx`).

### 8 Dec · Goal Contributions in Your Big Calls · equal boxes (RATEM TEAM file)

- When You Disagreed / When You Agreed (row "Big calls vs agreed", main `1:91987`, spec board `71:42554` rows `71:43049`, `79:42597`, `79:42624`, `79:42651`, `79:42679`, `79:42706`, `79:42733`): both boxes FILL the row height, SPACE_BETWEEN, number + caption grouped in a "Value" frame at the bottom, so numbers stay level when one label wraps. Instances `67:57532`, `67:61244`, `67:61250` follow.
- Prototype: `.j-ga-pair` children use `grid-template-rows: subgrid`.
- Report `Dec 8-5.pdf`.

### 8 Dec pm · D-59 widths + handoff

- Board `114:43400` now has a **Widths · compact phones** row `188:44760` (label `188:44759`): Standout (fans negative) at 360 `188:44765` and 375 `188:44809`, Wins and Losses (one side short) at 360 `188:44853` and 375 `188:44896`.
- **Handoff** title `189:44883`, block `189:44884` (10 rows: Standout data/number/copy/ⓘ, Wins/Losses data/rule, In the set, Widths, Accessibility, States).
- Board is now 3250 tall; Home records board `117:44035` moved to y 14921.
- Prototype: spoken labels on the two Standout numbers; `.wl-thin` stays on one line. Report `Dec 8-6.pdf`.
- Standout formula **confirmed** 8 Dec (MOTM minus next-best, per match, averaged): rule text `114:44328` and Handoff row `189:44885` say so. Report `Dec 8-6.pdf` re-issued.
