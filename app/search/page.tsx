import "../p1-social.css";
import { Suspense } from "react";
import { SearchScreen } from "@/components/p1/Social";

/** 18 Dec: search fans and clubs (Figma Phase 1 section 06). Review links: ?q=stu (results), ?q=xqz (no results). */
export default function Page() {
  return <Suspense fallback={<div className="p1" aria-busy="true" />}><SearchScreen /></Suspense>;
}
