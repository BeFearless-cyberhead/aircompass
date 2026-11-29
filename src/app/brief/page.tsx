import { connection } from "next/server";
import { BriefView } from "@/components/BriefView";

/** /brief route. */
export default async function BriefPage() {
  await connection();
  return <BriefView />;
}
