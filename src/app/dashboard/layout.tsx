import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import type { UserProfile } from "@/types";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login");
  }

  // Cargar perfil del usuario desde la BD
  const dbUser = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: {
      id: true,
      org_id: true,
      name: true,
      email: true,
      role: true,
      avatar_url: true,
      plan: true,
      plan_active: true,
    },
  });

  // Si no existe el perfil en BD el trigger de Supabase falló.
  if (!dbUser) {
    redirect("/login?error=profile_not_found");
  }

  const userProfile: UserProfile = {
    id: dbUser.id,
    org_id: dbUser.org_id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role as UserProfile["role"],
    avatar_url: dbUser.avatar_url,
    plan: dbUser.plan as UserProfile["plan"],
    plan_active: dbUser.plan_active,
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar user={userProfile} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
