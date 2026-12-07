import { redirect } from "next/navigation";

import NewRepairForm from "@/components/NewRepairForm";
import SiteHeader from "@/components/SiteHeader";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function NewRepairPage() {
  const user = await getStore().getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
        <NewRepairForm />
      </main>
    </div>
  );
}
