import { PeerCompare } from "@/components/p1/Peer";

/**
 * D-53 · Compare ratings: you and one fan you follow, player by player, on a match you both rated.
 * Review links: ?with=sam|lena|tom|marco &m=rated &view=pitch &state=loading|error.
 */
export default function Page() {
  return <PeerCompare />;
}
