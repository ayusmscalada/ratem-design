import type { ReactNode } from "react";
import type { TabId } from "@/lib/data";
import type { JournalTabId } from "@/lib/journal";

/* Section tab icons, shared by the Club Hub Insights tabs, the My Journal tabs and the review panel's screen list. */

// Tab icons: trophy, face, shirt, ball, clipboard (24 grid, 2px stroke, like the Club Hub section tabs).
export const HUB_TAB_ICON: Record<TabId, ReactNode> = {
  race: <path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H5a2.5 2.5 0 0 0 3 4.3M16.5 6H19a2.5 2.5 0 0 1-3 4.3M12 13.5v3.5M8.5 20.5h7M9.5 20.5c0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5" />,
  "fan-mood": <><circle cx="12" cy="12" r="8.5" /><path d="M8.6 14a4.2 4.2 0 0 0 6.8 0M9.3 9.6h.01M14.7 9.6h.01" /></>,
  players: <path d="M9 3.8 4 6.2l1.8 4.2 2.2-.8v10.8h8V9.6l2.2.8L20 6.2l-5-2.4a3 3 0 0 1-6 0z" />,
  matches: <><circle cx="12" cy="12" r="8.5" /><path d="m12 8.6 3 2.2-1.1 3.6h-3.8L9 10.8zM12 8.6V3.5M15 10.8l4.6-1.5M13.9 14.4l2.9 3.9M10.1 14.4l-2.9 3.9M9 10.8 4.4 9.3" /></>,
  manager: <><rect x="5" y="4.6" width="14" height="16" rx="2.2" /><path d="M9.2 4.6V3.4h5.6v1.2M8.8 10h6.4M8.8 13.5h6.4M8.8 17h3.8" /></>,
};

// Tab icons: medal, ID card, you + fans, clipboard, shirt (24 grid, 2px stroke, like the Club Hub and Insights tabs).
export const JOURNAL_TAB_ICON: Record<JournalTabId, ReactNode> = {
  motm: <><circle cx="12" cy="15" r="5.5" /><path d="M9 10.3 6.5 3.5h4.2L12 7M15 10.3l2.5-6.8h-4.2" /></>,
  identity: <><rect x="3.5" y="5" width="17" height="14" rx="2.4" /><circle cx="9" cy="10.8" r="2" /><path d="M6 16c.6-1.5 1.6-2.3 3-2.3s2.4.8 3 2.3M14.5 10h3M14.5 13.5h3" /></>,
  "vs-fans": <><circle cx="8.5" cy="8.5" r="3" /><path d="M3.5 19a5 5 0 0 1 10 0" /><circle cx="16.5" cy="9.5" r="2.5" /><path d="M15.2 14.2a4.3 4.3 0 0 1 5.3 4.8" /></>,
  manager: <><rect x="5" y="4.6" width="14" height="16" rx="2.2" /><path d="M9.2 4.6V3.4h5.6v1.2M8.8 10h6.4M8.8 13.5h6.4M8.8 17h3.8" /></>,
  players: <path d="M9 3.8 4 6.2l1.8 4.2 2.2-.8v10.8h8V9.6l2.2.8L20 6.2l-5-2.4a3 3 0 0 1-6 0z" />,
};
