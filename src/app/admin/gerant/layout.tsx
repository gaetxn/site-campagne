import { redirect } from "next/navigation";
import { getCurrentAdminRole } from "@/lib/current-role";
import { AdminNav } from "@/components/AdminNav";

export default async function GerantLayout({ children }: { children: React.ReactNode }) {
  const role = await getCurrentAdminRole();
  if (role !== "gerant") redirect("/admin");

  return (
    <div>
      <AdminNav role={role} />
      {children}
    </div>
  );
}
