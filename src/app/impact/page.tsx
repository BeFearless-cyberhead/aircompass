import { connection } from "next/server";
import { ImpactView } from "@/components/ImpactView";

/** /impact route. */
export default async function ImpactPage() {
  await connection();
  return <ImpactView />;
}
