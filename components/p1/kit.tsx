"use client";

/*
 * Phase 1 kit (30 Nov): the prototype side of the New Phase 1 Figma page. One file of small parts, the same components
 * as Figma section 02: icons, the large button, text field, checkbox, toggle, choice row, settings rows, code cells,
 * search, avatar, chips, social sign-in, fan take, badge medal, sheet, section title, stat tile and the RATEM logo.
 * Everything follows the one app style: Club Hub navy, RATEM blue for actions, green only for your ratings, fan yellow
 * for fans' numbers.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Take, Tier } from "@/lib/p1";
import { useMounted } from "./store";

/* ---------- icons (Lucide geometry, 1.8 stroke, as in the Figma Icon set) ---------- */
const PATHS = {
  "arrow-left": <><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="m16 6-4-4-4 4" /><path d="M12 2v13" /></>,
  mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
  lock: <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  "eye-off": <><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><path d="m2 2 20 20" /></>,
  user: <><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  "user-plus": <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6" /><path d="M22 11h-6" /></>,
  camera: <><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></>,
  image: <><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></>,
  trash: <><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></>,
  flag: <><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" /></>,
  ban: <><circle cx="12" cy="12" r="10" /><path d="m4.9 4.9 14.2 14.2" /></>,
  star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  check: <path d="M20 6 9 17l-5-5" />,
  sliders: <><path d="M21 4h-7" /><path d="M10 4H3" /><path d="M21 12h-9" /><path d="M8 12H3" /><path d="M21 20h-5" /><path d="M12 20H3" /><path d="M14 2v4" /><path d="M8 10v4" /><path d="M16 18v4" /></>,
  "log-out": <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>,
  shield: <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></>,
  file: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 13H8" /><path d="M16 17H8" /><path d="M10 9H8" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></>,
  phone: <><rect width="14" height="20" x="5" y="2" rx="2" /><path d="M12 18h.01" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>,
  "wifi-off": <><path d="M12 20h.01" /><path d="M8.5 16.43a5 5 0 0 1 7 0" /><path d="M5 12.86a10 10 0 0 1 5.17-2.69" /><path d="M19 12.86a10 10 0 0 0-2-1.52" /><path d="M2 8.82a15 15 0 0 1 4.18-2.64" /><path d="M22 8.82a15 15 0 0 0-11.29-3.76" /><path d="m2 2 20 20" /></>,
  calendar: <><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /></>,
  pencil: <><path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z" /><path d="m15 5 4 4" /></>,
  "thumbs-up": <><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" /></>,
  "thumbs-down": <><path d="M17 14V2" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" /></>,
  message: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  more: <><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></>,
  plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  minus: <path d="M5 12h14" />,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>,
  flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  home: <><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  globe: <><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  refresh: <><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></>,
  send: <><path d="M14.54 21.69a.5.5 0 0 0 .94-.02l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11z" /><path d="m21.85 2.15-10.94 10.94" /></>,
  sparkle: <path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z" />,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></>,
  at: <><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></>,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`p1-ico${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={style}>
      {PATHS[name]}
    </svg>
  );
}

const BRANDS = {
  google: <><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></>,
  apple: <path fill="#fff" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />,
  facebook: <path fill="#1877F2" d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07" />,
  x: <path fill="#fff" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24H16.17l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25H8.08l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />,
};

/* ---------- brand ---------- */
/** 18 Dec: the new RATEM logo (Figma RATEM logo 8:28283): colour or white, with or without the tagline. The tagline is
 *  part of the art, so height covers both. */
const LOGO_RATIO = { plain: 1310.05 / 679.5, tagline: 1310.05 / 843.29 };
export function Logo({ height = 40, tagline, white }: { height?: number; tagline?: boolean; white?: boolean }) {
  const src = `/brand/ratem-logo${white ? "-white" : ""}${tagline ? "-tagline" : ""}.svg`;
  return (
    <span className="p1-logo" style={{ "--h": `${height}px` } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={tagline ? "RATEM. Rate. Compare. Build your journal." : "RATEM"} width={Math.round(height * LOGO_RATIO[tagline ? "tagline" : "plain"])} height={height} />
    </span>
  );
}

/* ---------- bars and buttons ---------- */
export function PageBar({ title, back, action }: { title: string; back?: string; action?: { icon: IconName; label: string; onClick: () => void } }) {
  const router = useRouter();
  return (
    <header className="p1-bar">
      <button type="button" className="p1-ibtn" aria-label="Back" onClick={() => (back ? router.push(back, { scroll: false }) : router.back())}><Icon name="arrow-left" /></button>
      <h1 className="p1-bar-title">{title}</h1>
      {action && <button type="button" className="p1-ibtn" aria-label={action.label} onClick={action.onClick}><Icon name={action.icon} /></button>}
    </header>
  );
}

export function IconBtn({ icon, label, onClick, href, small }: { icon: IconName; label: string; onClick?: () => void; href?: string; small?: boolean }) {
  const cls = `p1-ibtn${small ? " s" : ""}`;
  if (href) return <Link href={href} scroll={false} className={cls} aria-label={label}><Icon name={icon} size={small ? 18 : 20} /></Link>;
  return <button type="button" className={cls} aria-label={label} onClick={onClick}><Icon name={icon} size={small ? 18 : 20} /></button>;
}

type BtnKind = "primary" | "secondary" | "danger" | "ghost";
export function Btn({ kind = "primary", icon, href, onClick, disabled, children, small }: { kind?: BtnKind; icon?: IconName; href?: string; onClick?: () => void; disabled?: boolean; children: ReactNode; small?: boolean }) {
  const cls = `p1-btn ${kind}${small ? " small" : ""}`;
  const inner = <>{icon && <Icon name={icon} size={16} />}<span>{children}</span></>;
  if (href && !disabled) return <Link className={cls} href={href} scroll={false}>{inner}</Link>;
  return <button type="button" className={cls} onClick={onClick} disabled={disabled}>{inner}</button>;
}

/* ---------- form ---------- */
export function Field({ label, icon, value, onChange, type = "text", placeholder, helper, error, readOnly, inputMode }: {
  label: string; icon?: IconName; value: string; onChange?: (v: string) => void; type?: "text" | "email" | "password"; placeholder?: string;
  helper?: string; error?: string; readOnly?: boolean; inputMode?: "text" | "email" | "numeric";
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  const pw = type === "password";
  // Figma (Log in · wrong password): an error shows the alert icon where the eye sits. While typing, the eye stays.
  const alert = !!error && (!pw || !focus);
  return (
    <div className={`p1-field${error ? " error" : ""}${readOnly ? " ro" : ""}`}>
      <label className="p1-field-label" htmlFor={id}>{label}</label>
      <span className="p1-field-box">
        {icon && <Icon name={icon} />}
        <input id={id} type={pw && !show ? "password" : pw ? "text" : type} value={value} placeholder={placeholder} readOnly={readOnly} inputMode={inputMode}
          aria-invalid={error ? true : undefined} aria-describedby={error || helper ? `${id}-h` : undefined} onChange={(e) => onChange?.(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
        {pw && !alert && <button type="button" className="p1-eye" onMouseDown={(e) => e.preventDefault()} aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)}><Icon name={show ? "eye-off" : "eye"} /></button>}
        {alert && <Icon name="alert" className="p1-err" />}
      </span>
      {(error || helper) && <span className="p1-field-help" id={`${id}-h`}>{error || helper}</span>}
    </div>
  );
}

export function TextArea({ label, value, onChange, placeholder, words, hideLabel }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; words?: number; hideLabel?: boolean }) {
  const id = useId();
  const n = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <div className="p1-field">
      <label className={hideLabel ? "sr-only" : "p1-field-label"} htmlFor={id}>{label}</label>
      <textarea id={id} className="p1-area" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} rows={4} />
      {words && <span className={`p1-count${n > words ? " over" : ""}`}>{n} / {words} words</span>}
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="p1-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="p1-check-box" aria-hidden><Icon name="check" size={14} /></span>
      <span className="p1-check-label">{children}</span>
    </label>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`p1-toggle${on ? " on" : ""}`} onClick={() => onChange(!on)}><i /></button>;
}

export function Choices({ name, options, value, onChange }: { name: string; options: readonly string[]; value: string | null; onChange: (v: string) => void }) {
  return (
    <div className="p1-choices" role="radiogroup">
      {options.map((o) => (
        <label key={o} className={`p1-choice${value === o ? " on" : ""}`}>
          <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} />
          <span className="p1-radio" aria-hidden />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

export function CodeInput({ value, onChange, length = 6 }: { value: string; onChange: (v: string) => void; length?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="p1-code" onClick={() => ref.current?.focus()}>
      <input ref={ref} className="p1-code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={length} value={value} aria-label={`${length}-digit code`}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))} />
      {Array.from({ length }, (_, i) => <span key={i} className={`p1-code-cell${i === value.length ? " active" : ""}`} aria-hidden>{value[i] ?? ""}</span>)}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search fans and clubs", autoFocus }: { value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean }) {
  return (
    <label className={`p1-search${value ? " typing" : ""}`}>
      <Icon name="search" size={18} />
      <input type="search" value={value} placeholder={placeholder} aria-label={placeholder} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} />
      {value && <button type="button" aria-label="Clear" onClick={() => onChange("")}><Icon name="x" size={12} /></button>}
    </label>
  );
}

export function Chips<T extends string>({ items, value, onChange, label }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="p1-chips" role="radiogroup" aria-label={label}>
      {items.map((i) => <button key={i.id} type="button" role="radio" aria-checked={value === i.id} className={value === i.id ? "on" : undefined} onClick={() => onChange(i.id)}>{i.label}</button>)}
    </div>
  );
}

export function SocialRow({ onPick }: { onPick: (provider: string) => void }) {
  return (
    <div className="p1-social">
      {(["google", "apple", "facebook", "x"] as const).map((p) => (
        <button key={p} type="button" aria-label={`Continue with ${p === "x" ? "X" : p[0].toUpperCase() + p.slice(1)}`} onClick={() => onPick(p)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>{BRANDS[p]}</svg>
        </button>
      ))}
    </div>
  );
}

/* ---------- lists ---------- */
export function Group({ cap, children }: { cap?: string; children: ReactNode }) {
  return (
    <section className="p1-group-wrap" aria-label={cap}>
      {cap && <h2 className="p1-cap">{cap}</h2>}
      <div className="p1-group">{children}</div>
    </section>
  );
}

export function Row({ icon, title, sub, value, danger, href, onClick, right, chevron = true }: {
  icon: IconName; title: string; sub?: string; value?: string; danger?: boolean; href?: string; onClick?: () => void; right?: ReactNode; chevron?: boolean;
}) {
  const inner = (
    <>
      <span className="p1-tile"><Icon name={icon} /></span>
      <span className="p1-row-text"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {value && <span className="p1-row-value">{value}</span>}
      {right}
      {chevron && !danger && !right && <Icon name="chevron-right" size={18} className="p1-chev" />}
    </>
  );
  const cls = `p1-row${danger ? " danger" : ""}`;
  if (href) return <Link href={href} scroll={false} className={cls}>{inner}</Link>;
  if (onClick) return <button type="button" className={cls} onClick={onClick}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}

export function ToggleRow({ title, sub, on, onChange }: { title: string; sub?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="p1-row">
      <span className="p1-row-text"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  );
}

export function SectionTitle({ title, caption, action }: { title: string; caption?: string; action?: ReactNode }) {
  return (
    <div className="p1-sec">
      <div><h2>{title}</h2>{caption && <p>{caption}</p>}</div>
      {action}
    </div>
  );
}

export function StatTile({ label, value, unit, you }: { label: string; value: string | number; unit?: string; you?: boolean }) {
  return (
    <div className="p1-stat">
      <small>{label}</small>
      <span><b className={`num${you ? " you" : ""}`}>{value}</b>{unit && <em>{unit}</em>}</span>
    </div>
  );
}

/* ---------- people ---------- */
export function Avatar({ initials, size = "m", photo }: { initials: string; size?: "s" | "m" | "l"; photo?: string }) {
  return (
    <span className={`p1-av ${size}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img src={photo} alt="" /> : initials}
    </span>
  );
}

const TAKE_TAG = { similar: ["Most similar to you", "sparkle"], disagree: ["Biggest disagreement", "alert"], following: ["You follow", "users"] } as const;

/** One fan's take on a match. Their rating is fan data, so it's fan yellow. Shown only after you rate (or once closed). */
export function FanTake({ take, onMore, onCompare, compare = true, meta }: { take: Take; onMore?: () => void; onCompare?: () => void; compare?: boolean; meta?: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const tag = take.tag ? TAKE_TAG[take.tag] : null;
  return (
    <article className="p1-take">
      {tag && <span className={`p1-tag ${take.tag}`}><Icon name={tag[1]} size={12} />{tag[0]}</span>}
      <div className="p1-take-head">
        <Avatar initials={take.initials} size="s" />
        <span className="p1-take-who"><b>{take.name}</b><small>{meta ?? take.meta}</small></span>
        <span className="p1-take-rating"><small>Match</small><b className="num">{take.rating.toFixed(1)}</b></span>
      </div>
      <p className="p1-take-motm"><Icon name="trophy" size={14} /><small>MOTM</small><b>{take.motm}</b></p>
      <p className="p1-take-text">{take.text}</p>
      <div className="p1-take-actions">
        <button type="button" aria-pressed={vote === "up"} className={vote === "up" ? "on" : undefined} onClick={() => setVote((v) => (v === "up" ? null : "up"))}><Icon name="thumbs-up" size={16} />{take.likes + (vote === "up" ? 1 : 0)}</button>
        <button type="button" aria-pressed={vote === "down"} className={vote === "down" ? "on" : undefined} onClick={() => setVote((v) => (v === "down" ? null : "down"))}><Icon name="thumbs-down" size={16} />{take.dislikes + (vote === "down" ? 1 : 0)}</button>
        {/* Figma section 05: Compare and the menu sit right after the reactions. */}
        {compare && onCompare && <button type="button" className="p1-link p1-take-cmp" onClick={onCompare}>Compare<Icon name="chevron-right" size={14} /></button>}
        {onMore && <button type="button" aria-label={`More about ${take.name}'s take`} onClick={onMore}><Icon name="more" size={18} /></button>}
      </div>
    </article>
  );
}

/* ---------- badge medal (lit hex medal per tier; tiers not reached are dimmed, never locked) ---------- */
const TIER: Record<Tier, [string, string, string, string, IconName]> = {
  Rookie: ["#f2ac7a", "#ba7042", "#78401e", "#e29664", "sparkle"],
  Regular: ["#f4f7ff", "#a7b2d3", "#596776", "#c4d4fb", "star"],
  Committed: ["#8fd8ff", "#3d7bff", "#0c2297", "#3d7bff", "shield"],
  Supporter: ["#ffe9a3", "#f2be45", "#8f6500", "#ffd34d", "trophy"],
  "Die Hard": ["#ffd76a", "#ff6b5e", "#5a3dd6", "#ff6b5e", "flame"],
};
const hex = (r: number) => [-90, -30, 30, 90, 150, 210].map((a) => `${(44 + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(46 + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`).join(" ");

export function Medal({ tier, size = 88, dim }: { tier: Tier; size?: number; dim?: boolean }) {
  const id = useId().replace(/:/g, "");
  const [l, m, d, g, glyph] = TIER[tier];
  return (
    <span className={`p1-medal${dim ? " dim" : ""}`} style={{ width: size, height: size * 92 / 88 }} aria-hidden>
      <svg viewBox="0 0 88 92" width={size} height={size * 92 / 88}>
        <defs>
          <radialGradient id={`${id}g`}><stop offset="0" stopColor={g} stopOpacity=".55" /><stop offset=".55" stopColor={g} stopOpacity=".18" /><stop offset="1" stopColor={g} stopOpacity="0" /></radialGradient>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={l} /><stop offset=".5" stopColor={m} /><stop offset="1" stopColor={d} /></linearGradient>
          <linearGradient id={`${id}i`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d} /><stop offset="1" stopColor={m} stopOpacity=".85" /></linearGradient>
        </defs>
        <circle cx="44" cy="46" r="46" fill={`url(#${id}g)`} />
        <polygon points={hex(36)} fill={`url(#${id}m)`} stroke={l} strokeWidth="1.5" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${g}) drop-shadow(0 5px 6px rgba(0,0,0,.45))` }} />
        <polygon points={hex(25)} fill={`url(#${id}i)`} stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeLinejoin="round" />
      </svg>
      <Icon name={glyph} size={size * 0.27} className="p1-medal-glyph" />
    </span>
  );
}

/** 18 Dec (Figma "Badge chip"): your badge as one chip everywhere (onboarding, Home, My Journal header). The tier's lit
 *  medal, the tier name in the display font, a tier-tinted fill with a rim and a soft glow in the medal's colours. */
export function BadgeChip({ tier, className }: { tier: Tier; className?: string }) {
  const [l, , d, g] = TIER[tier];
  return (
    <span className={`p1-badge${className ? ` ${className}` : ""}`} style={{ "--bl": l, "--bd": d, "--bg": g } as CSSProperties}>
      <Medal tier={tier} size={23} />
      {tier}
    </span>
  );
}

/* ---------- sheet (navy glass, 28 top radius, over a navy scrim) ---------- */
export function P1Sheet({ open, onClose, title, sub, close = true, children }: { open: boolean; onClose: () => void; title: string; sub?: string; close?: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); opener?.focus({ preventScroll: true }); };
  }, [open, onClose]);
  if (!open || !mounted) return null;
  const root = document.getElementById("sheet-root");
  if (!root) return null;
  return createPortal(
    <div className="sheet-backdrop p1-scrim" onClick={onClose}>
      <div className="p1-sheet" ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="p1-grab" aria-hidden />
        <div className="p1-sheet-head">
          <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
          {close && <button type="button" className="p1-ibtn" aria-label="Close" onClick={onClose}><Icon name="x" /></button>}
        </div>
        <div className="p1-sheet-body">{children}</div>
      </div>
    </div>,
    root,
  );
}

/* ---------- art ---------- */
/** Full-screen photo with the navy fade (onboarding, sign-in, splash). */
/** crop = a Figma CROP image fill as fractions of the photo (x, y, w, h), for photos framed tighter than "cover". */
export type PhotoCrop = { x: number; y: number; w: number; h: number };
export function PhotoBg({ src, fade = "onb", position, crop }: { src: string; fade?: "onb" | "auth" | "splash" | "head"; position?: string; crop?: PhotoCrop }) {
  const style: CSSProperties | undefined = crop
    ? { position: "absolute", width: `${100 / crop.w}%`, height: `${100 / crop.h}%`, left: `${(-crop.x / crop.w) * 100}%`, top: `${(-crop.y / crop.h) * 100}%`, maxWidth: "none", objectFit: "fill" }
    : position ? { objectPosition: position } : undefined;
  return (
    <div className={`p1-bg ${fade}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" style={style} />
    </div>
  );
}

/** Soft radial light, as used behind the hero art. */
export function Glow({ color = "#074aff", size = 320, x = "50%", y = "40%", strength = 0.5 }: { color?: string; size?: number; x?: string; y?: string; strength?: number }) {
  return <i className="p1-glow" style={{ "--c": color, "--s": `${size}px`, left: x, top: y, opacity: strength } as CSSProperties} aria-hidden />;
}

export function Spacer() {
  return <span className="p1-flex" aria-hidden />;
}
