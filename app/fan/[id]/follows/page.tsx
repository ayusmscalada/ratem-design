import "../../../p1-social.css";
import { Suspense } from "react";
import { Follows } from "@/components/p1/Social";
import { PROFILES } from "@/components/p1/SocialData";

export function generateStaticParams() {
  return [{ id: "me" }, ...PROFILES.map((p) => ({ id: p.id }))];
}

type Params = Promise<{ id: string }>;

async function Body({ params }: { params: Params }) {
  const { id } = await params;
  return <Follows id={id} />;
}

/** 18 Dec: followers, following and clubs. /fan/me/follows is your own list (followers get Remove). ?tab=following|clubs. */
export default function Page({ params }: { params: Params }) {
  return <Suspense fallback={<div className="p1" aria-busy="true" />}><Body params={params} /></Suspense>;
}
