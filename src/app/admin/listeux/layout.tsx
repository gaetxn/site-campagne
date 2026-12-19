import { redirect } from "next/navigation";
import { getCurrentAdminRole } from "@/lib/current-role";
import { AdminNav } from "@/components/AdminNav";

export default async function ListeuxLayout({ children }: { children: React.ReactNode }) {
  const role = await getCurrentAdminRole();
  if (!role) redirect("/admin");

  return (
    <div>
      <AdminNav role={role} />
      {children}
    </div>
  );
}
