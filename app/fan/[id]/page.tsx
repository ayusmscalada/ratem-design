import "../../p1-social.css";
import { Suspense } from "react";
import { FanProfile } from "@/components/p1/SocialFan";
import { PROFILES } from "@/components/p1/SocialData";

export function generateStaticParams() {
  return PROFILES.map((p) => ({ id: p.id }));
}

type Params = Promise<{ id: string }>;

async function Body({ params }: { params: Params }) {
  const { id } = await params;
  return <FanProfile id={id} />;
}

/** 18 Dec: a fan's profile. Review links: ?tab=matches, ?view=theirs|you|vsfans|all, ?sheet=actions|report. */
export default function Page({ params }: { params: Params }) {
  return <Suspense fallback={<div className="p1" aria-busy="true" />}><Body params={params} /></Suspense>;
}
