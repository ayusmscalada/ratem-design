import "../../p1-social.css";
import { Suspense } from "react";
import { ClubProfile } from "@/components/p1/Social";
import { CLUB_LIST, slug } from "@/components/p1/SocialData";
import { CLUB } from "@/lib/data";

export function generateStaticParams() {
  return CLUB_LIST.filter((c) => c.name !== CLUB).map((c) => ({ id: slug(c.name) }));
}

type Params = Promise<{ id: string }>;

async function Body({ params }: { params: Params }) {
  const { id } = await params;
  return <ClubProfile id={id} />;
}

/** 18 Dec: another club's fanbase, read-only. ?tab=ratings|fixtures. */
export default function Page({ params }: { params: Params }) {
  return <Suspense fallback={<div className="p1" aria-busy="true" />}><Body params={params} /></Suspense>;
}
