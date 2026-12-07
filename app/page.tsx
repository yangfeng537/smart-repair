import { redirect } from "next/navigation";

import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getStore().getUser();
  redirect(user ? "/repairs" : "/login");
}
