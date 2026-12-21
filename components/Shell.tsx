"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { usePrototype } from "./Provider";
import { Img } from "./ui";
import { HUB_TAB_ICON, JOURNAL_TAB_ICON } from "./TabIcons";
import { TABS, type EdgeStates, type ShiftCase } from "@/lib/data";
import { JOURNAL_TABS } from "@/lib/journal";
import { GuestJournal } from "./p1/Guest";
import { StarterJournal } from "./p1/Starter";
import { clearGuestRating, clearRulesSeen, clearStarter, useStarter } from "./p1/store";

/* ---------- review panel (outside the app) ----------
   25 Nov: a card as tall as the phone. The head (brand, title, "Now viewing" with previous / next) stays put and only
   the body scrolls: every screen with its icon, colour-coded by section, then the prototype states as segmented
   switches in collapsible groups, each change marked, with one reset. */

type Tone = "t-hub" | "t-you" | "t-fan";
/** guest (D-65): the link opens as a guest ("fresh" also clears the guest's rating on this phone). */
type Screen = { href: string; match?: string; label: string; meta?: string; sub: string; icon: ReactNode; guest?: true | "fresh"; starter?: true };
type Section = { id: string; title: string; tone: Tone; screens: Screen[] };

const ICON = {
  hub: <path d="M4 10.4 12 4l8 6.4V20h-5.4v-5.6H9.4V20H4z" />,
  journal: <path d="M4 5.6c2.6-1 5.4-.9 8 .6 2.6-1.5 5.4-1.6 8-.6V19c-2.6-1-5.4-.9-8 .6-2.6-1.5-5.4-1.6-8-.6zM12 6.2v13.4" />,
  story: <><rect x="6" y="3.5" width="12" height="17" rx="2.6" /><path d="M10.6 9.4v5.2l4.2-2.6z" /></>,
  reveal: <path d="m12 3.6 2.6 5.2 5.7.8-4.1 4 1 5.7-5.2-2.7-5.1 2.7 1-5.7-4.2-4 5.7-.8z" />,
  drill: <path d="M5 6h14M5 12h8M5 18h5M15.5 14.5 19 18l-3.5 3.5M19 18h-6" />,
  whistle: <><path d="M9 9h11.5v3.2H14A5.5 5.5 0 1 1 9 9z" /><path d="M9 14.5h.01M5.4 5.2l1.4 2" /></>,
};

const SECTIONS: Section[] = [
  {
    // 18 Dec: the new logo on the splash, then five value-led pages (one benefit each, launch features only).
    id: "welcome", title: "Welcome", tone: "t-hub",
    screens: [
      { href: "/welcome", match: "/welcome", label: "Splash + onboarding", meta: "New logo", sub: "The new logo, then five pages: same game, your season, the fan you are, your fanbase, one club. Skip jumps to the last.", icon: ICON.reveal },
      { href: "/welcome?splash=1", label: "Splash", meta: "Navy", sub: "The white logo and tagline on plain navy. Tap to start.", icon: ICON.reveal },
      { href: "/welcome?page=2", label: "Your season", meta: "2 of 5", sub: "Your top players, two compact rated match cards, your streak and your badge.", icon: ICON.journal },
      { href: "/welcome?page=5", label: "One club, sign up", meta: "5 of 5", sub: "Create your account, pick your club, then rate your first match.", icon: ICON.hub },
      { href: "/welcome?page=5&ways=3", label: "Three ways in", meta: "Guest", sub: "Create account, Log in, or look around as a guest and try one rating.", icon: ICON.hub },
    ],
  },
  {
    // 18 Dec: the Phase 1 account screens (Figma section 03): sign up, verify, About you, pick your club, log in, reset.
    id: "account", title: "Account", tone: "t-hub",
    screens: [
      { href: "/account/create", match: "/account/create", label: "Create account", sub: "Email and password, terms and 16+ ticks, then verify, About you and your club.", icon: ICON.reveal },
      { href: "/account/verify", match: "/account/verify", label: "Verify email", sub: "Six code cells, Verify at 6 digits, resend after 0:45.", icon: ICON.drill },
      { href: "/account/about", match: "/account/about", label: "About you", meta: "Step 2 of 3", sub: "Name and username, photo optional.", icon: ICON.journal },
      { href: "/account/about?sheet=photo", label: "Profile photo", meta: "Sheet", sub: "Camera or library; Remove once a photo is set.", icon: ICON.journal },
      { href: "/account/club", match: "/account/club", label: "Pick your club", meta: "Step 3 of 3", sub: "Search, Austria · Bundesliga, can't change later.", icon: ICON.hub },
      { href: "/account/club?sheet=confirm", label: "Confirm club", meta: "Sheet", sub: "Second confirm, then the new fan's Home.", icon: ICON.hub },
      { href: "/account/login", match: "/account/login", label: "Log in", sub: "Forgot password sits under the password field.", icon: ICON.hub },
      { href: "/account/login?error=password", label: "Log in · wrong password", meta: "Error", sub: "The error sits on the password field; the next try goes through.", icon: ICON.hub },
      { href: "/account/forgot", match: "/account/forgot", label: "Forgot password", meta: "1 of 3", sub: "Email for a 6-digit code.", icon: ICON.drill },
      { href: "/account/reset", match: "/account/reset", label: "Reset code", meta: "2 of 3", sub: "Continue at 6 digits.", icon: ICON.drill },
      { href: "/account/new-password", match: "/account/new-password", label: "New password", meta: "3 of 3", sub: "Strength and rule ticks; saving logs you in.", icon: ICON.drill },
    ],
  },
  {
    // 30 Nov: the Phase 1 main screens, redesigned in the one app style (New Phase 1 Figma page).
    id: "p1", title: "Home & rating", tone: "t-hub",
    screens: [
      { href: "/home", match: "/home", label: "Home", sub: "Your matches, the match to rate and your season, with fans rating live.", icon: <path d="M4 10.3 12 4l8 6.3V19a1.4 1.4 0 0 1-1.4 1.4H15v-5.2a1.1 1.1 0 0 0-1.1-1.1h-3.8A1.1 1.1 0 0 0 9 15.2v5.2H5.4A1.4 1.4 0 0 1 4 19z" /> },
      { href: "/home?first=1", label: "First match", meta: "New fan", sub: "A new fan's Home: 3 starter ratings on this season's matches (D-66).", icon: ICON.reveal },
      { href: "/home?tab=following", label: "Following", sub: "Takes from fans you follow, once you've rated or the window closed.", icon: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .8 3 2.8 3 6" /></> },
      { href: "/home?life=final", label: "Rated match", meta: "Compare ready", sub: "The rated card keeps Match insights and Compare line-ups (D-53 lifecycle: ?life=).", icon: ICON.whistle },
      { href: "/compare?with=sam&m=rated", match: "/compare", label: "Compare ratings", meta: "You vs Sam", sub: "You and a fan you follow, player by player, List or Pitch.", icon: <><circle cx="8" cy="8" r="3.2" /><circle cx="16" cy="8" r="3.2" /><path d="M2.5 19c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4M10.5 19c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4" /></> },
      { href: "/match-states?status=b", match: "/match-states", label: "Card status styles", meta: "Open · Rated · Missed", sub: "The match card status candidates side by side, on Home and Club Hub.", icon: <><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" strokeDasharray="2.5 2" /></> },
      { href: "/rate", match: "/rate", label: "Rate the match", meta: "List", sub: "Rate the open match player by player, then pick your MOTM.", icon: ICON.reveal },
      { href: "/rate?view=pitch", label: "Rate on the pitch", meta: "Pitch", sub: "The same rating, on the line-up: tap a kit to rate.", icon: <><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M4 12h16" /><circle cx="12" cy="12" r="2.6" /></> },
      { href: "/rate?guide=1", label: "First-time guide", sub: "How rating works opens by itself (48 hours, 3 starter ratings), then four steps.", icon: ICON.drill },
      { href: "/match", match: "/match", label: "Match", meta: "@ Rapid Wien", sub: "You vs the fans, player by player, once you've rated.", icon: ICON.whistle },
      { href: "/fans", match: "/fans", label: "What fans think", sub: "Fans' takes: most similar to you, biggest disagreement, everyone.", icon: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /> },
    ],
  },
  {
    // D-65 (client, 15 Dec): a guest rates one of the 3 latest matches, sees how they compare, then signs up to keep it.
    id: "guest", title: "Guest", tone: "t-hub",
    screens: [
      { href: "/account/club?guest=1", label: "Guest · pick your club", sub: "Can still switch; locks when the account is made.", icon: ICON.hub, guest: "fresh" },
      { href: "/account/create?guest=1", label: "Create account · rating kept", sub: "Verify, About you, then Saved to your account.", icon: ICON.reveal, guest: true },
      { href: "/account/login?guest=1", label: "Log in · rating kept", sub: "The rating moves to the account.", icon: ICON.hub, guest: true },
      { href: "/account/about?guest=1&saved=open", label: "Saved to your account", meta: "Inside the window", sub: "Stamp, counts with the fans, Pick 2 more matches.", icon: ICON.whistle, guest: true },
      { href: "/account/about?guest=1&saved=late&m=hartberg", label: "Rating saved", meta: "After the window", sub: "Saved as a late rating; the fans' numbers stay final.", icon: ICON.whistle, guest: true },
      { href: "/account/create?guest=1&outcome=fail", label: "Sign-up didn't go through", meta: "Error", sub: "Tap Create account: the guest rating stays on the phone.", icon: ICON.drill, guest: true },
      { href: "/account/create?guest=1&outcome=closed", label: "Window closed during sign-up", sub: "Tap Create account: save as a late rating, or clear it.", icon: ICON.drill, guest: true },
      { href: "/account/login?guest=1&clash=1", label: "Already rated on this account", sub: "Tap Log in: choose which rating to keep.", icon: ICON.drill, guest: true },
      { href: "/account/create?guest=1&outcome=season", label: "Rating can't be saved", meta: "New season", sub: "Tap Create account: never a silent drop.", icon: ICON.drill, guest: true },
      { href: "/home?account=guest", label: "Guest Home", meta: "3 to rate", sub: "No account: pick one of the 3 latest matches to rate. Nothing is saved yet.", icon: ICON.reveal, guest: "fresh" },
      { href: "/rate?account=guest&m=rapid", label: "Guest rating", meta: "Window open", sub: "Rate it like anyone else, then check and submit. Saved on this phone, never with the fans.", icon: ICON.drill, guest: "fresh" },
      { href: "/match?account=guest&guest=rated&m=rapid", label: "Your rating vs the fans", meta: "Fans so far", sub: "Straight after submitting: Agreement Score, the fans' numbers so far, then Keep this rating.", icon: ICON.whistle, guest: true },
      { href: "/match?account=guest&guest=rated&m=hartberg", label: "Rated a closed match", meta: "Fans final", sub: "A guest rating on one of the two older matches: the fans' numbers are final. Signing up saves it as a late rating.", icon: ICON.whistle, guest: true },
      { href: "/home?account=guest&guest=rated", label: "Guest Home, rated", meta: "Rated on top", sub: "The rated card on top with the Agreement Score; the other two say Sign up to rate.", icon: ICON.hub, guest: true },
      { href: "/my-journal?account=guest", label: "My Journal, closed", meta: "Guest", sub: "My Journal and match stories open with a free account.", icon: ICON.journal, guest: true },
    ],
  },
  {
    // D-66 (15 Dec): a new fan's 3 starter ratings, on any of this season's matches. Each link starts fresh.
    id: "starter", title: "New fan · starter ratings", tone: "t-hub",
    screens: [
      { href: "/home?state=new", label: "3 starter ratings", meta: "Just signed up", sub: "Home offers the 3 latest matches: the open one with the fans' deadline, the older two with the fans' numbers final.", icon: ICON.reveal, starter: true },
      { href: "/rate?m=hartberg&new=1&sheet=review", label: "Submit a past match", meta: "Fans final", sub: "Uses 1 of the 3. It goes to My Journal and the compare, never the fans' numbers. Final once sent.", icon: ICON.drill, starter: true },
      { href: "/rate?m=hartberg&new=1&sheet=saved", label: "Saved after the window", meta: "Rated late", sub: "See how the fans saw it, or pick the next match.", icon: ICON.drill, starter: true },
      { href: "/rate?new=1&sheet=saved", label: "Saved inside the window", meta: "Counts with fans", sub: "The open match counts with the fans and stays editable until they close.", icon: ICON.drill, starter: true },
      { href: "/home?state=new&starter=1", label: "1 rated, 2 left", meta: "Rated late", sub: "The rated card moves to the top: You, Fans, Agreement Score, Fans' story and Compare line-ups.", icon: ICON.hub, starter: true },
      { href: "/my-journal?starter=1", label: "My Journal, pick any match", meta: "Rate now", sub: "Every other match this season with Rate now. No line-up: Can't be rated.", icon: ICON.journal, starter: true },
      { href: "/home?state=new&starter=2", label: "2 rated, 1 left", sub: "Newest rating first, then the latest match still to rate.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=3", label: "All 3 rated", meta: "Record ready", sub: "Said once, then Your record from those 3. New matches open for 48 hours.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=few", label: "Only 1 match played", sub: "Early in the season: one card, 1 to rate.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=regular", label: "Regular Home after the 3", sub: "Later on: the next match as one line, then your last 2 rated and Your record.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=later", label: "Back later, a new match is open", sub: "Played since you joined: Rate next, its own 48 hours, no starter rating used.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=laterrated", label: "New match rated, 2 still left", sub: "Tirol didn't use a starter rating, so 2 are still left.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=push", label: "A new rating pushes the oldest off", sub: "4 rated: the newest 2 stay on Home, the rest are in My Journal.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=few2", label: "Early season, 2 played", sub: "1 rated, 1 starter rating left.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=few2done", label: "Early season, both used", sub: "Next match, then your 2 ratings and Your record.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=none", label: "Club hasn't played yet", sub: "First match of the season as one line, nothing to rate yet.", icon: ICON.hub, starter: true },
      { href: "/home?state=new&starter=1&loading=1", label: "New fan Home loading", sub: "Header in, cards as placeholders.", icon: ICON.hub, starter: true },
      { href: "/rate?m=hartberg&new=1&sheet=review&submit=fail", label: "Couldn't send", meta: "Error", sub: "Tap Submit ratings: nothing is used up, try again.", icon: ICON.drill, starter: true },
    ],
  },
  {
    // 18 Dec: Phase 1 search & social (Figma section 06): search, fan profiles with the compare views, another club.
    id: "social", title: "Search & social", tone: "t-hub",
    screens: [
      { href: "/search", match: "/search", label: "Search", meta: "Recent", sub: "Recent searches and fans popular with your club.", icon: ICON.drill },
      { href: "/search?q=stu", label: "Search results", sub: "Clubs first, then fans, matching text highlighted.", icon: ICON.drill },
      { href: "/search?q=xqz", label: "No results", sub: "Quiet card with a spelling hint.", icon: ICON.drill },
      { href: "/fan/sam", match: "/fan/sam", label: "Fan profile", meta: "Same club", sub: "Opens on You vs Sam; the switch changes the score and everything below.", icon: ICON.hub },
      { href: "/fan/sam?tab=matches", label: "Fan profile · Matches", sub: "Matches you both rated, 4 + Show all.", icon: ICON.hub },
      { href: "/fan/sam/match/rated?view=you", match: "/fan/sam/match/rated", label: "Match compare", sub: "One match in each view, Pitch or List, gaps over 0.3 in red.", icon: ICON.reveal },
      { href: "/fan/ana", match: "/fan/ana", label: "Fan profile", meta: "Other club, private", sub: "Insights private; matches compared with their club's fans.", icon: ICON.hub },
      { href: "/fan/jonas", match: "/fan/jonas", label: "Fan profile", meta: "No shared match", sub: "Comparisons switched off until you both rate one.", icon: ICON.hub },
      { href: "/fan/sam?sheet=actions", label: "Profile actions", meta: "Sheet", sub: "Share, Unfollow, Block, Report.", icon: ICON.whistle },
      { href: "/fan/sam?sheet=report", label: "Report a fan", meta: "Sheet", sub: "Reason required before Send report.", icon: ICON.whistle },
      { href: "/fan/sam/follows", match: "/fan/sam/follows", label: "Followers & following", sub: "Followers / Following / Clubs tabs with search.", icon: ICON.story },
      { href: "/fan/me/follows", match: "/fan/me/follows", label: "Your followers", sub: "Your own list: Remove with Undo.", icon: ICON.story },
      { href: "/club/rapid-wien", match: "/club/rapid-wien", label: "Another club", sub: "Club Hub header, read-only Overview / Ratings / Fixtures.", icon: ICON.hub },
    ],
  },
  {
    // 18 Dec: Phase 1 profile & settings, notifications and system (Figma sections 07 and 08).
    id: "profile", title: "Profile & settings", tone: "t-hub",
    screens: [
      { href: "/profile", match: "/profile", label: "My profile", sub: "Your header, badge progress, then settings.", icon: ICON.hub },
      { href: "/profile?sheet=logout", label: "Log out", meta: "Sheet", sub: "A reassuring confirm, then back to the welcome screens.", icon: ICON.hub },
      { href: "/profile/details", match: "/profile/details", label: "Profile details", sub: "Read-only. Your club can't be changed.", icon: ICON.drill },
      { href: "/profile/edit", match: "/profile/edit", label: "Edit profile", sub: "Name, username and photo. Email is read-only.", icon: ICON.drill },
      { href: "/profile/badges", match: "/profile/badges", label: "Badges", meta: "Rookie", sub: "Tiers not reached are dimmed with how many to go.", icon: ICON.reveal },
      { href: "/profile/notifications", match: "/profile/notifications", label: "Notification settings", sub: "Alerts grouped by what they're for.", icon: ICON.drill },
      { href: "/profile/privacy", match: "/profile/privacy", label: "Privacy & visibility", sub: "Which insights other fans see, who sees your follows.", icon: ICON.drill },
      { href: "/profile/about", match: "/profile/about", label: "About & legal", sub: "About, Terms and Privacy under the RATEM logo.", icon: ICON.journal },
      { href: "/profile/legal?doc=terms", match: "/profile/legal", label: "Legal document", meta: "Terms", sub: "One template for Terms, Privacy and About.", icon: ICON.journal },
      { href: "/profile/security", match: "/profile/security", label: "Account & security", sub: "Password, devices, blocked fans, export and delete.", icon: ICON.drill },
      { href: "/profile/devices", match: "/profile/devices", label: "Devices", sub: "Signed-in devices, log out of each.", icon: ICON.drill },
      { href: "/profile/password", match: "/profile/password", label: "Change password", sub: "Old, new and confirm, with a strength bar.", icon: ICON.drill },
      { href: "/profile/blocked", match: "/profile/blocked", label: "Blocked fans", sub: "Unblock, and an empty state (?state=empty).", icon: ICON.drill },
      { href: "/profile/export", match: "/profile/export", label: "Export your data", sub: "Choose what to export, see past requests.", icon: ICON.drill },
      { href: "/profile/export/requested", match: "/profile/export/requested", label: "Export requested", sub: "When the link arrives.", icon: ICON.drill },
      { href: "/profile/delete?reason=notifications", match: "/profile/delete", label: "Delete account", meta: "Reason", sub: "Pick a reason; a fix is offered once.", icon: ICON.drill },
      { href: "/profile/delete/confirm", match: "/profile/delete/confirm", label: "Delete account", meta: "Confirm", sub: "Four plain points, then type DELETE.", icon: ICON.drill },
      { href: "/profile/help", match: "/profile/help", label: "Help & support", sub: "FAQs in an accordion, then Contact us.", icon: ICON.story },
      { href: "/profile/contact", match: "/profile/contact", label: "Contact us", sub: "How to reach support.", icon: ICON.story },
      { href: "/notifications", match: "/notifications", label: "Notifications", meta: "2 unread", sub: "Today, Yesterday, Earlier; swipe left to delete; Clear all in ···.", icon: ICON.reveal },
      { href: "/notifications?state=empty", label: "Notifications, empty", sub: "You're all caught up.", icon: ICON.reveal },
      { href: "/offline", match: "/offline", label: "Offline", sub: "No connection, bottom bar kept.", icon: ICON.whistle },
    ],
  },
  {
    id: "hub", title: "Club Hub", tone: "t-hub",
    screens: [
      { href: "/club-hub", match: "/club-hub", label: "Hub", sub: "What the fanbase thinks of the club this season.", icon: ICON.hub },
      ...TABS.map((t) => ({ href: `/club-hub/insights/${t.id}`, match: `/club-hub/insights/${t.id}`, label: t.label, sub: t.question, icon: HUB_TAB_ICON[t.id] })),
    ],
  },
  {
    id: "journal", title: "My Journal", tone: "t-you",
    screens: [
      { href: "/my-journal", match: "/my-journal", label: "Journal home", sub: "Your own ratings, your season and your match stories.", icon: ICON.journal },
      ...JOURNAL_TABS.map((t) => ({ href: `/my-journal/${t.id}`, match: `/my-journal/${t.id}`, label: t.label, sub: t.question, icon: JOURNAL_TAB_ICON[t.id] })),
      { href: "/my-journal/match/rated", match: "/my-journal/match/rated", label: "Match insights", meta: "vs Inter", sub: "Your story after rating a match, card by card.", icon: ICON.story },
      { href: "/my-journal/match/open?reveal=1", match: "/my-journal/match/open", label: "Rate → reveal", meta: "@ Rapid Wien", sub: "Rate the open match, then watch your story reveal.", icon: ICON.reveal },
      // Same path as Manager & Team (only the query differs), so it never shows as the current screen.
      { href: "/my-journal/manager?result=W", label: "Drill-down", meta: "Wins → matches", sub: "From a season figure to the matches behind it.", icon: ICON.drill },
    ],
  },
  {
    id: "fans", title: "Fan match insights", tone: "t-fan",
    screens: [
      { href: "/club-hub/match/gladbach", match: "/club-hub/match/gladbach", label: "Finished match", meta: "@ Gladbach", sub: "The fanbase's story of a match after full time.", icon: ICON.whistle },
    ],
  },
];
const ALL = SECTIONS.flatMap((s) => s.screens.map((screen) => ({ screen, section: s })));

type Opt = { v: string; short: string; hint?: string };
type Setting = { id: string; label: string; opts: Opt[]; get: (e: EdgeStates) => string; set: (v: string) => Partial<EdgeStates> };
type Group = { id: string; title: string; items: Setting[] };
const onOff = (e: boolean) => (e ? "on" : "off");

// The first option of every setting is the default the prototype opens with.
const GROUPS: Group[] = [
  {
    id: "journal", title: "My Journal",
    items: [
      { id: "journal", label: "Journal history", opts: [{ v: "full", short: "Full season", hint: "13 matches rated" }, { v: "new", short: "New fan", hint: "2 matches rated" }], get: (e) => e.journal, set: (v) => ({ journal: v as EdgeStates["journal"] }) },
      { id: "premium", label: "Premium previews", opts: [{ v: "off", short: "Hidden", hint: "Free launch" }, { v: "on", short: "Shown", hint: "How Premium is teased" }], get: (e) => onOff(e.premium), set: (v) => ({ premium: v === "on" }) },
      { id: "plan", label: "Premium (MOTM Picks contexts, MOTM deeper, 2 You vs Fans)", opts: [{ v: "hidden", short: "Free", hint: "Launch: MOTM teaser once you qualify (approved 7 Dec)" }, { v: "teaser", short: "Free · vs Fans teaser", hint: "Adds the You vs Fans teaser (proposal, pending)" }, { v: "premium", short: "Premium", hint: "Entitled fan" }], get: (e) => e.plan, set: (v) => ({ plan: v as EdgeStates["plan"] }) },
      { id: "calls", label: "Big calls that qualify", opts: [{ v: "real", short: "Real", hint: "All four, from the sample ratings" }, { v: "0", short: "0", hint: "None yet: no section, no teaser line" }, { v: "1", short: "1", hint: "Boldest Call alone: no counter, no steps" }, { v: "2", short: "2", hint: "Boldest Call + Goal Contributions in Your Big Calls" }, { v: "3", short: "3", hint: "All but Your MOTM Split" }, { v: "4", short: "4", hint: "All four" }], get: (e) => e.calls, set: (v) => ({ calls: v as EdgeStates["calls"] }) },
      { id: "callsStatus", label: "Big calls status", opts: [{ v: "ready", short: "Ready", hint: "Data in" }, { v: "loading", short: "Loading", hint: "First load" }, { v: "error", short: "Error", hint: "Couldn't load, with Try again" }, { v: "checking", short: "Checking", hint: "A match just closed" }, { v: "new", short: "New", hint: "A card qualifies while you look" }], get: (e) => e.callsStatus, set: (v) => ({ callsStatus: v as EdgeStates["callsStatus"] }) },
      { id: "deeper", label: "MOTM deeper cards that qualify (Premium)", opts: [{ v: "real", short: "Real", hint: "From the sample ratings" }, { v: "0", short: "0", hint: "None yet: one quiet line" }, { v: "1", short: "1", hint: "Home or Away alone" }, { v: "2", short: "2", hint: "Wins and Losses + Home or Away" }, { v: "3", short: "3", hint: "All three" }], get: (e) => e.deeper, set: (v) => ({ deeper: v as EdgeStates["deeper"] }) },
      { id: "deeperStatus", label: "MOTM deeper status", opts: [{ v: "ready", short: "Ready", hint: "Data in" }, { v: "loading", short: "Loading", hint: "First load" }, { v: "error", short: "Error", hint: "Couldn't load, with Try again" }], get: (e) => e.deeperStatus, set: (v) => ({ deeperStatus: v as EdgeStates["deeperStatus"] }) },
      { id: "rare", label: "Rare moments", opts: [{ v: "off", short: "Hidden", hint: "Launch (they come later)" }, { v: "on", short: "Shown", hint: "Record card + Your records" }], get: (e) => onOff(e.rare), set: (v) => ({ rare: v === "on" }) },
    ],
  },
  {
    id: "story", title: "Match stories",
    items: [
      { id: "motmTie", label: "Match MOTM vote", opts: [{ v: "lead", short: "Clear leader", hint: "Story card 6" }, { v: "tie", short: "Tie at the top", hint: "Story card 6" }], get: (e) => (e.motmTie ? "tie" : "lead"), set: (v) => ({ motmTie: v === "tie" }) },
      { id: "runPair", label: "On a run", opts: [{ v: "one", short: "As it happens" }, { v: "pair", short: "Up and down", hint: "Both runs at once (demo)" }], get: (e) => (e.runPair ? "pair" : "one"), set: (v) => ({ runPair: v === "pair" }) },
      { id: "proposal", label: "Clear standout line", opts: [{ v: "off", short: "As agreed" }, { v: "on", short: "D-09 proposal", hint: "How rare it is for you" }], get: (e) => onOff(e.proposal), set: (v) => ({ proposal: v === "on" }) },
    ],
  },
  {
    id: "data", title: "Data states",
    items: [
      { id: "history", label: "Match History", opts: [{ v: "ready", short: "Loaded" }, { v: "loading", short: "Loading" }, { v: "error", short: "Failed", hint: "Failed to load" }], get: (e) => e.history, set: (v) => ({ history: v as EdgeStates["history"] }) },
      { id: "comp", label: "Match card competition", opts: [{ v: "match", short: "League", hint: "The match's own (Bundesliga)" }, { v: "ucl", short: "Europe", hint: "Champions League skin" }, { v: "cup", short: "Cup", hint: "ÖFB Cup skin" }], get: (e) => e.comp, set: (v) => ({ comp: v as EdgeStates["comp"] }) },
      { id: "raceTie", label: "Season MOTM Race", opts: [{ v: "lead", short: "Clear leader" }, { v: "tie", short: "Tie at the top" }, { v: "gap", short: "Big gap", hint: "15 vs 5, one award date missing" }, { v: "solo", short: "No chase yet", hint: "Only the leader has an award" }], get: (e) => (e.raceTie ? "tie" : e.raceGap ? "gap" : e.raceSolo ? "solo" : "lead"), set: (v) => ({ raceTie: v === "tie", raceGap: v === "gap", raceSolo: v === "solo" }) },
      { id: "mood", label: "Fanbase Mood", opts: [{ v: "normal", short: "Rated", hint: "Rated fixtures" }, { v: "none", short: "No fixtures", hint: "No fixtures yet" }], get: (e) => e.mood, set: (v) => ({ mood: v as EdgeStates["mood"] }) },
      { id: "mvt", label: "Manager vs Team", opts: [{ v: "below", short: "Lower", hint: "Manager below the team (sample)" }, { v: "level", short: "Level", hint: "Equal: neutral 0.0 badge" }, { v: "above", short: "Higher", hint: "Manager above the team" }], get: (e) => e.mvt, set: (v) => ({ mvt: v as EdgeStates["mvt"] }) },
      { id: "managerGap", label: "Manager: Home vs Away", opts: [{ v: "gap", short: "Differ", hint: "Home and away differ" }, { v: "equal", short: "Equal", hint: "Home and away equal" }], get: (e) => e.managerGap, set: (v) => ({ managerGap: v as EdgeStates["managerGap"] }) },
      { id: "managerTrend", label: "Manager Rating Trend", opts: [{ v: "many", short: "Five", hint: "Five fixtures" }, { v: "one", short: "One", hint: "One fixture" }, { v: "none", short: "None", hint: "No fixtures" }], get: (e) => e.managerTrend, set: (v) => ({ managerTrend: v as EdgeStates["managerTrend"] }) },
      { id: "draws", label: "Team Rating by Result", opts: [{ v: "yes", short: "Has draws" }, { v: "no", short: "No draws" }], get: (e) => (e.draws ? "yes" : "no"), set: (v) => ({ draws: v === "yes" }) },
      { id: "shiftCase", label: "Who's Up groups", opts: [{ v: "mixed", short: "Both" }, { v: "up", short: "Warming only" }, { v: "down", short: "Cooling only" }, { v: "none", short: "Nobody moving" }, { v: "three", short: "3 each" }, { v: "many", short: "10 + 4", hint: "10 warming, 4 cooling (D-40)" }], get: (e) => e.shiftCase, set: (v) => ({ shiftCase: v as ShiftCase }) },
      { id: "partial", label: "Who's Up, Who's Down", opts: [{ v: "ok", short: "Loaded" }, { v: "fail", short: "Partial", hint: "Failed (partial load)" }], get: (e) => (e.partial ? "fail" : "ok"), set: (v) => ({ partial: v === "fail" }) },
    ],
  },
  {
    id: "account", title: "Account & season",
    items: [
      { id: "account", label: "Viewer", opts: [{ v: "in", short: "Signed in" }, { v: "out", short: "Signed out" }, { v: "restricted", short: "Restricted" }, { v: "guest", short: "Guest", hint: "No account: rates 1 of the 3 latest matches (D-65)" }], get: (e) => e.account, set: (v) => ({ account: v as EdgeStates["account"] }) },
      { id: "followResult", label: "Follow request", opts: [{ v: "ok", short: "Succeeds" }, { v: "fail", short: "Fails", hint: "Connection error" }], get: (e) => e.followResult, set: (v) => ({ followResult: v as EdgeStates["followResult"] }) },
      { id: "season", label: "Season", opts: [{ v: "current", short: "Current" }, { v: "archived", short: "Ended", hint: "Season archived" }], get: (e) => e.season, set: (v) => ({ season: v as EdgeStates["season"] }) },
      { id: "sample", label: "Sample size", opts: [{ v: "full", short: "Full", hint: "16 rated matches" }, { v: "low", short: "Early", hint: "Early season, 3 matches" }], get: (e) => e.sample, set: (v) => ({ sample: v as EdgeStates["sample"] }) },
    ],
  },
];
const ALL_SETTINGS = GROUPS.flatMap((g) => g.items);
const DEFAULTS = ALL_SETTINGS.reduce<Partial<EdgeStates>>((acc, s) => ({ ...acc, ...s.set(s.opts[0].v) }), {});
const isChanged = (s: Setting, e: EdgeStates) => s.get(e) !== s.opts[0].v;

function Glyph({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>;
}

function NowViewing({ pathname }: { pathname: string }) {
  const i = ALL.findIndex((x) => x.screen.match === pathname);
  if (i < 0) {
    const section = SECTIONS.find((s) => s.id === (pathname.startsWith("/welcome") ? "welcome" : pathname.startsWith("/account") ? "account" : /^\/(search|fan|club)\//.test(pathname + "/") ? "social" : /^\/(profile|notifications|offline)/.test(pathname) ? "profile" : pathname.startsWith("/my-journal") ? "journal" : /^\/(home|rate|match|fans)/.test(pathname) ? "p1" : "hub"))!;
    return (
      <div className={`rv-now ${section.tone}`}>
        <div className="rv-now-top"><span className="rv-now-sec"><i />{section.title}</span></div>
        <div className="rv-now-main"><span className="rv-now-ico"><Glyph size={20}>{ICON.drill}</Glyph></span><div><strong>Linked screen</strong><small>{pathname}</small></div></div>
        <p>Opened from inside the app. Pick any screen below to jump back.</p>
      </div>
    );
  }
  const { screen, section } = ALL[i];
  const prev = ALL[(i - 1 + ALL.length) % ALL.length];
  const next = ALL[(i + 1) % ALL.length];
  return (
    <div className={`rv-now ${section.tone}`} aria-live="polite">
      <div className="rv-now-top">
        <span className="rv-now-sec"><i />{section.title}</span>
        <span className="rv-now-count num">{i + 1} / {ALL.length}</span>
      </div>
      <div className="rv-now-main">
        <span className="rv-now-ico"><Glyph size={20}>{screen.icon}</Glyph></span>
        <div><strong>{screen.label}</strong>{screen.meta && <small>{screen.meta}</small>}</div>
      </div>
      <p>{screen.sub}</p>
      <div className="rv-now-nav">
        <Link href={prev.screen.href} scroll={false} aria-label={`Previous screen: ${prev.screen.label}`}><span aria-hidden>‹</span><b>{prev.screen.label}</b></Link>
        <Link href={next.screen.href} scroll={false} aria-label={`Next screen: ${next.screen.label}`}><b>{next.screen.label}</b><span aria-hidden>›</span></Link>
      </div>
    </div>
  );
}

function ReviewPanel() {
  const { edges, setEdges } = usePrototype();
  const pathname = usePathname();
  const body = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({ journal: true });
  const changed = ALL_SETTINGS.filter((s) => isChanged(s, edges)).length;
  // D-65: guest links open as a guest; any other link leaves guest mode (signed in again).
  const viewAs = (x: Screen) => {
    if (x.guest === "fresh") { clearGuestRating(); clearRulesSeen(); }
    if (x.starter) clearRulesSeen();
    // D-66: starter links start fresh; any other link ends starter mode.
    clearStarter();
    if (x.guest) setEdges({ account: "guest" });
    else if (edges.account === "guest") setEdges({ account: "in" });
  };

  // Keep the current screen's link in view. Scrolls only the panel body (scrollIntoView could also move the stage).
  useEffect(() => {
    const b = body.current;
    const a = b?.querySelector<HTMLElement>("a.on");
    if (!b || !a) return;
    if (a.offsetTop < b.scrollTop || a.offsetTop + a.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = a.offsetTop - b.clientHeight / 3;
  }, [pathname]);

  return (
    <aside className="review" aria-label="Prototype controls">
      <div className="review-head">
        <div className="rv-brand">
          <span className="rv-mark" aria-hidden>R</span>
          <span className="review-eyebrow">RATEM prototype</span>
          <span className="rv-pill" title="Frontend only, using sample data. These controls sit outside the app.">Sample data</span>
        </div>
        <h1>Home, Club Hub<br />&amp; My Journal</h1>
        <NowViewing pathname={pathname} />
      </div>
      <div className="review-body" ref={body}>
        {SECTIONS.map((s) => (
          <section key={s.id} className={`rv-sec ${s.tone}`}>
            <h2><i aria-hidden />{s.title}<span className="num">{s.screens.length}</span></h2>
            <nav aria-label={s.title}>
              {s.screens.map((x) => {
                const on = x.match === pathname;
                return (
                  <Link key={x.href} href={x.href} scroll={false} className={on ? "on" : undefined} aria-current={on ? "page" : undefined} onClick={() => viewAs(x)}>
                    <span className="rv-ico"><Glyph>{x.icon}</Glyph></span>
                    <span className="rv-label">{x.label}{x.meta && <small>{x.meta}</small>}</span>
                  </Link>
                );
              })}
            </nav>
          </section>
        ))}

        <div className="rv-states-head">
          <h2>Prototype states</h2>
          {changed > 0 && <button type="button" onClick={() => setEdges(DEFAULTS)}>Reset {changed}</button>}
        </div>
        {GROUPS.map((g) => {
          const n = g.items.filter((s) => isChanged(s, edges)).length;
          return (
            <details key={g.id} className="rv-group" open={!!open[g.id]} onToggle={(e) => { const o = e.currentTarget.open; setOpen((st) => (!!st[g.id] === o ? st : { ...st, [g.id]: o })); }}>
              <summary>
                <span>{g.title}</span>
                {n > 0 && <em>{n} changed</em>}
                <span className="rv-group-n num">{g.items.length}</span>
                <svg className="rv-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3 4.5 3 3 3-3" /></svg>
              </summary>
              <div className="rv-group-body">
                {g.items.map((s) => {
                  const cur = s.get(edges);
                  const opt = s.opts.find((o) => o.v === cur);
                  return (
                    <div key={s.id} className={`rv-set${isChanged(s, edges) ? " changed" : ""}`}>
                      <span className="rv-set-label" id={`rv-${s.id}`}>{s.label}</span>
                      <div className={`rv-seg n${s.opts.length}`} role="radiogroup" aria-labelledby={`rv-${s.id}`}>
                        {s.opts.map((o) => (
                          <button key={o.v} type="button" role="radio" aria-checked={cur === o.v} className={cur === o.v ? "on" : undefined} onClick={() => setEdges(s.set(o.v))}>{o.short}</button>
                        ))}
                      </div>
                      {opt?.hint && <small className="rv-hint">{opt.hint}</small>}
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
        <p className="rv-foot">Frontend only, using sample data. These controls sit outside the app.</p>
      </div>
    </aside>
  );
}

/* ---------- screen guide (outside the app, right of the phone) ----------
   25 Nov: what is on the screen in the phone. Every card on it is listed (read from the headings in the phone), the one
   in view is marked as you scroll, and a click scrolls the phone to it, sideways too when the card sits in a swipe set. */

type GuideItem = { key: string; label: string; kind: "top" | "group" | "child"; stacked: boolean; color: string; el: HTMLElement };

function ScreenGuide({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const pathname = usePathname();
  const router = useRouter();
  const [items, setItems] = useState<GuideItem[]>([]);
  const [active, setActive] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const itemsRef = useRef<GuideItem[]>([]);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const spy = () => {
      const all = itemsRef.current;
      const rt = root.getBoundingClientRect();
      const max = root.scrollHeight - root.clientHeight;
      setProgress(max > 4 ? Math.min(1, root.scrollTop / max) : 1);
      const vertical = all.filter((i) => i.kind !== "child" || i.stacked);
      let cur = vertical[0];
      for (const it of vertical) if (it.el.getBoundingClientRect().top - rt.top <= 150) cur = it;
      if (max > 4 && root.scrollTop >= max - 2 && vertical.length) cur = vertical[vertical.length - 1];
      const keys = cur ? [cur.key] : [];
      // In a swipe set, the card on screen is the one nearest the middle of the phone.
      const nearest = new Map<Element, { key: string; d: number }>();
      for (const it of all) {
        if (it.kind !== "child" || it.stacked) continue;
        const set = it.el.closest(".j-set");
        if (!set) continue;
        const r = it.el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - (rt.left + rt.width / 2));
        const best = nearest.get(set);
        if (!best || d < best.d) nearest.set(set, { key: it.key, d });
      }
      // Marked in full only when its set is the part in view; otherwise just a filled dot.
      nearest.forEach((v, set) => keys.push(set === cur?.el ? v.key : `~${v.key}`));
      setActive((prev) => (prev.join("|") === keys.join("|") ? prev : keys));
    };
    const scan = () => {
      const next: GuideItem[] = [...root.querySelectorAll<HTMLElement>("h2")].filter((h) => h.offsetParent !== null).map((h, i) => {
        const sec = (h.closest("section") ?? h.parentElement ?? h) as HTMLElement;
        const set = h.closest(".j-set");
        const kind = sec.classList.contains("j-set") ? "group" : set ? "child" : "top";
        const label = (sec.getAttribute("aria-label") && !sec.getAttribute("aria-labelledby") ? sec.getAttribute("aria-label") : h.textContent) ?? "";
        return { key: `${i}-${label}`, label, kind, stacked: !!set?.classList.contains("open"), color: getComputedStyle(sec).getPropertyValue("--a").trim(), el: sec };
      });
      const prev = itemsRef.current;
      if (prev.length !== next.length || prev.some((p, i) => p.key !== next[i].key || p.el !== next[i].el || p.color !== next[i].color)) {
        itemsRef.current = next;
        setItems(next);
      }
      spy();
    };
    let frame = 0;
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(spy); };
    let timer: ReturnType<typeof setTimeout>;
    const mo = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(scan, 150); });
    mo.observe(root, { childList: true, subtree: true });
    root.addEventListener("scroll", onScroll, { capture: true, passive: true });
    scan();
    return () => { mo.disconnect(); root.removeEventListener("scroll", onScroll, { capture: true }); cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [scroller, pathname]);

  // Keep the marked row in view inside the guide's own list.
  useEffect(() => {
    const l = list.current;
    const a = l?.querySelector<HTMLElement>("li.on");
    if (!l || !a) return;
    if (a.offsetTop < l.scrollTop || a.offsetTop + a.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = a.offsetTop - l.clientHeight / 2;
  }, [active]);

  // [ and ] step through the screens. (The arrow keys already belong to the match stories.)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.closest("input, select, textarea"))) return;
      if (e.key !== "[" && e.key !== "]") return;
      const i = Math.max(0, ALL.findIndex((x) => x.screen.match === pathname));
      const to = ALL[(i + (e.key === "]" ? 1 : -1) + ALL.length) % ALL.length];
      router.push(to.screen.href, { scroll: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pathname, router]);

  const go = (it: GuideItem) => {
    const root = scroller.current;
    if (!root) return;
    const swipe = it.kind === "child" && !it.stacked;
    const target = (swipe ? it.el.closest<HTMLElement>(".j-set") : null) ?? it.el;
    root.scrollTo({ top: target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 52, behavior: "smooth" });
    // The card sits in a slide inside the set's sideways track.
    const track = it.el.closest<HTMLElement>(".j-set-track");
    const slide = it.el.closest<HTMLElement>(".j-set-slide") ?? it.el;
    if (swipe && track) track.scrollTo({ left: slide.offsetLeft - ((track.firstElementChild as HTMLElement | null)?.offsetLeft ?? 0), behavior: "smooth" });
  };

  const cards = items.filter((i) => i.kind !== "group").length;
  return (
    <aside className="guide" aria-label="What is on this screen">
      <section className="guide-card guide-outline">
        <header>
          <h2>On this screen</h2>
          {cards > 0 && <span className="num">{cards} {cards === 1 ? "part" : "parts"}</span>}
        </header>
        <div className="guide-progress" aria-hidden><i style={{ transform: `scaleX(${progress})` }} /></div>
        {items.length ? (
          <ol ref={list}>
            {items.map((it) => {
              const on = active.includes(it.key);
              return (
                <li key={it.key} className={`${it.kind}${on ? " on" : ""}${active.includes(`~${it.key}`) ? " showing" : ""}`} style={it.color ? ({ "--c": it.color } as CSSProperties) : undefined}>
                  <button type="button" onClick={() => go(it)} aria-current={on ? "true" : undefined}><i aria-hidden /><span>{it.label}</span></button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="guide-empty">A full-screen story. Move through it with the arrows in the phone, or the <kbd>←</kbd> <kbd>→</kbd> keys.</p>
        )}
      </section>
      <section className="guide-card guide-key">
        <h2>Colour key</h2>
        <ul>
          <li><span className="k you">7.3</span>Your ratings</li>
          <li><span className="k fan">7.1</span>The fans&apos; ratings</li>
          <li><span className="k live"><i />Live</span>Fans are still rating</li>
        </ul>
      </section>
      <section className="guide-card guide-keys">
        <h2>Shortcuts</h2>
        <ul>
          <li><span><kbd>[</kbd><kbd>]</kbd></span>Previous / next screen</li>
          <li><span><kbd>←</kbd><kbd>→</kbd></span>Story cards</li>
        </ul>
      </section>
    </aside>
  );
}

/* 29 Nov: the bottom bar in the app's own bar style, the same language as the Club Hub section tabs. One floating glass
   capsule edge to edge (16 margins), three equal tabs with the icon over the label, and the open tab marked by the RATEM
   blue pill with its glow, which slides to the tab you open. Icons share one outline set and fill softly when open.
   A navy fade under the bar lets the page dissolve behind it instead of cutting off. */
const NAV_ICON = {
  home: <path d="M4 10.3 12 4l8 6.3V19a1.4 1.4 0 0 1-1.4 1.4H15v-5.2a1.1 1.1 0 0 0-1.1-1.1h-3.8A1.1 1.1 0 0 0 9 15.2v5.2H5.4A1.4 1.4 0 0 1 4 19z" />,
  hub: <path d="M12 3.2c2.5 1.7 5.2 2.5 8 2.4v6.1c0 4.5-3.1 7.8-8 9.5-4.9-1.7-8-5-8-9.5V5.6c2.8.1 5.5-.7 8-2.4z" />,
  journal: <><path d="M3.6 5.7c2.9-1 5.7-.8 8.4.9 2.7-1.7 5.5-1.9 8.4-.9v12.7c-2.9-1-5.7-.8-8.4.9-2.7-1.7-5.5-1.9-8.4-.9z" /><path className="nav-line" d="M12 6.6v13" /></>,
};

function NavIcon({ name }: { name: keyof typeof NAV_ICON }) {
  return <svg className="nav-ico" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fillOpacity="0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{NAV_ICON[name]}</svg>;
}

function BottomNav() {
  const pathname = usePathname();
  // Post-match insights are full screen: no bottom nav over the story. Nor over rating a match, the match page or
  // the fans' takes (30 Nov, Phase 1): each has its own back.
  if (/^\/(my-journal\/match|club-hub\/match|rate|match|fans|welcome|account|profile\/(edit|password|export\/requested|delete))(\/|$)/.test(pathname)) return null;
  // 18 Dec: search, fan profiles, another club, your profile and notifications open from Home, so Home stays lit.
  const at = pathname.startsWith("/my-journal") ? 2 : /^\/(home|search|fan|club|profile|notifications|offline)(\/|$)/.test(pathname) ? 0 : 1;
  return (
    <div className="nav-dock">
      <nav className="bottom-nav" aria-label="Main" style={{ "--at": at } as CSSProperties}>
        <i className="nav-pill" aria-hidden />
        <Link href="/home" scroll={false} className={at === 0 ? "on" : undefined} aria-current={at === 0 ? "page" : undefined}>
          <NavIcon name="home" />
          <span>Home</span>
        </Link>
        <Link href="/club-hub" scroll={false} className={at === 1 ? "on" : undefined} aria-current={at === 1 ? "page" : undefined}>
          <NavIcon name="hub" />
          <span>Club Hub</span>
        </Link>
        <Link href="/my-journal" scroll={false} className={at === 2 ? "on" : undefined} aria-current={at === 2 ? "page" : undefined}>
          <NavIcon name="journal" />
          <span>My Journal</span>
        </Link>
      </nav>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { toast, dismissToast, edges } = usePrototype();
  // D-65: My Journal and match stories are closed to guests, on every Journal route.
  const guestJournal = edges.account === "guest" && pathname.startsWith("/my-journal");
  // D-66: a new fan's My Journal lists this season's matches with Rate now while starter ratings are in play.
  const starter = useStarter();
  const starterJournal = !guestJournal && edges.account === "in" && pathname === "/my-journal" && starter.active;
  const scroller = useRef<HTMLDivElement>(null);
  const offsets = useRef<Record<string, number>>({});

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = offsets.current[pathname] ?? 0;
  }, [pathname]);

  return (
    <div className="stage">
      <ReviewPanel />
      <div className="phone">
        <div className="status-bar" aria-hidden>
          <Img src="status-time.svg" w={33} h={13} />
          <Img src="status-right.svg" w={71} h={13} />
        </div>
        <div
          className="screen"
          ref={scroller}
          onScroll={(e) => {
            offsets.current[pathname] = e.currentTarget.scrollTop;
          }}
        >
          {guestJournal ? <GuestJournal /> : starterJournal ? <StarterJournal /> : children}
        </div>
        <BottomNav />
        <div className="toast-zone" role="status" aria-live="polite">
          {toast && (
            <div className={`toast ${toast.tone ?? "info"}`} key={toast.message}>
              {toast.tone === "success" && <span className="toast-icon" aria-hidden>✓</span>}
              <span className="toast-msg">{toast.message}</span>
              {toast.action && (
                <button className="toast-action" onClick={() => { const run = toast.action!.run; dismissToast(); run(); }}>{toast.action.label}</button>
              )}
            </div>
          )}
        </div>
        <div id="sheet-root" />
      </div>
      <ScreenGuide scroller={scroller} />
    </div>
  );
}
