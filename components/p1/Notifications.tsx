"use client";

/*
 * Phase 1 · Notifications & system states (Figma section 08, 8:38741).
 *   /notifications           Today, Yesterday and Earlier; unread rows tinted with a dot; swipe a row left to Delete;
 *                            Mark all as read and Clear all in ···. ?state=empty = You're all caught up.
 *   /offline                 No connection, bottom bar kept so you can move on.
 * 17 Dec: the match story alert is the Agreement Score going final ("Your Agreement Score for vs Inter is final: 64%").
 */

import { useRouter } from "next/navigation";
import { useRef, useState, type PointerEvent } from "react";
import { NOTIFS, type Notif } from "@/lib/p1";
import { usePrototype } from "../Provider";
import { useReviewParam } from "../SwipeSet";
import { Btn, Icon, P1Sheet, PageBar, type IconName } from "./kit";
import { Orb } from "./Profile";

/** The list as in Figma (17 Dec wording for the story alert). */
const LIST: Notif[] = NOTIFS.map((n) => (n.id === "story" ? { ...n, title: "Your Agreement Score for vs Inter is final: 64%" } : n));
const GROUPS = ["Today", "Yesterday", "Earlier"] as const;
const REVEAL = 88;

function NotifRow({ n, onOpen, onDelete }: { n: Notif; onOpen: () => void; onDelete: () => void }) {
  const [x, setX] = useState(0);
  const [following, setFollowing] = useState(false);
  const drag = useRef<{ x0: number; base: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent) => { drag.current = { x0: e.clientX, base: x, moved: false }; };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (Math.abs(dx) > 6) d.moved = true;
    if (d.moved) setX(Math.max(-REVEAL, Math.min(0, d.base + dx)));
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) setX((v) => (v < -REVEAL / 2 ? -REVEAL : 0));
    else if (x) setX(0);
    else onOpen();
  };
  return (
    <div className={`ntf-row${n.unread ? " unread" : ""}`}>
      <button type="button" className="ntf-del" tabIndex={x ? 0 : -1} aria-hidden={!x} onClick={onDelete}><Icon name="trash" size={18} />Delete</button>
      <div className="ntf-main" style={{ transform: `translateX(${x}px)` }} role="button" tabIndex={0} aria-label={`${n.title}${n.unread ? ", unread" : ""}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setX(0); }}
        onKeyDown={(e) => { if (e.key === "Enter") onOpen(); if (e.key === "Delete" || e.key === "Backspace") onDelete(); }}>
        <span className={`p1-tile ntf-tile ${n.tone}`}><Icon name={n.icon as IconName} /></span>
        <span className="ntf-text">
          <b>{n.title}</b>
          {n.body && <small>{n.body}</small>}
          <em>{n.time}</em>
        </span>
        {n.follow && (
          <button type="button" className={`ntf-follow${following ? " on" : ""}`} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setFollowing((f) => !f); }}>
            {following ? "Following" : <><Icon name="plus" size={12} />Follow</>}
          </button>
        )}
        {n.unread && <i className="ntf-dot" aria-hidden />}
      </div>
    </div>
  );
}

export function Notifications() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const emptyLink = useReviewParam("state", "empty");
  const [gone, setGone] = useState<string[]>([]);
  const [read, setRead] = useState(false);
  const [sheet, setSheet] = useState(false);
  const list = emptyLink ? [] : LIST.filter((n) => !gone.includes(n.id)).map((n) => (read ? { ...n, unread: false } : n));
  const open = (n: Notif) => { if (n.href) router.push(n.href, { scroll: false }); };
  return (
    <div className="p1 prf page-in">
      <PageBar title="Notifications" back="/home" action={list.length ? { icon: "more", label: "More options", onClick: () => setSheet(true) } : undefined} />
      {list.length ? (
        <div className="p1-content prf-content ntf-content">
          {GROUPS.map((g) => {
            const rows = list.filter((n) => n.group === g);
            if (!rows.length) return null;
            return (
              <section key={g} className="p1-group-wrap" aria-label={g}>
                <h2 className="p1-cap">{g}</h2>
                <div className="p1-group ntf-group">
                  {rows.map((n) => <NotifRow key={n.id} n={n} onOpen={() => open(n)} onDelete={() => { setGone((s) => [...s, n.id]); showToast("Notification deleted"); }} />)}
                </div>
              </section>
            );
          })}
          <p className="prf-note ntf-hint">Swipe a notification left to delete it.</p>
        </div>
      ) : (
        <div className="p1-content prf-content">
          <div className="prf-done tall">
            <span className="prf-orb big"><Icon name="bell" size={40} /></span>
            <h2>You’re all caught up</h2>
            <p>We’ll let you know when your next match opens for rating.</p>
          </div>
        </div>
      )}
      <P1Sheet open={sheet} onClose={() => setSheet(false)} title="Notifications">
        <Btn kind="secondary" icon="check" onClick={() => { setRead(true); setSheet(false); }}>Mark all as read</Btn>
        <Btn kind="danger" icon="trash" onClick={() => { setGone(LIST.map((n) => n.id)); setSheet(false); showToast("Notifications cleared"); }}>Clear all</Btn>
      </P1Sheet>
    </div>
  );
}

export function Offline() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const [tries, setTries] = useState(0);
  return (
    <div className="p1 prf page-in">
      <div className="p1-content prf-content">
        <div className="prf-done tall offline">
          <Orb icon="wifi-off" />
          <h2>You’re offline</h2>
          <p>Check your connection and try again. Anything you’ve rated but not submitted stays on this phone.</p>
          <Btn kind="secondary" onClick={() => { if (tries === 0) { setTries(1); showToast("Still no connection"); } else router.push("/home", { scroll: false }); }}>Try again</Btn>
        </div>
      </div>
    </div>
  );
}
