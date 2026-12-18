import "../../../../p1-social.css";
import { Suspense } from "react";
import { FanMatch } from "@/components/p1/SocialFan";
import { PROFILES, matchesOf } from "@/components/p1/SocialData";

export function generateStaticParams() {
  return PROFILES.flatMap((p) => matchesOf(p).map((m) => ({ id: p.id, m: m.id })));
}

type Params = Promise<{ id: string; m: string }>;

async function Body({ params }: { params: Params }) {
  const { id, m } = await params;
  return <FanMatch id={id} m={m} />;
}

/** 18 Dec: one match, compared in the view picked on the profile. ?view=theirs|you|vsfans|all, ?lineup=list. */
export default function Page({ params }: { params: Params }) {
  return <Suspense fallback={<div className="p1" aria-busy="true" />}><Body params={params} /></Suspense>;
}
