import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Building2, Plus } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { name: true, org_id: true },
  });

  if (!dbUser) redirect("/login");

  const propertyCount = await prisma.property.count({
    where: { org_id: dbUser.org_id },
  });

  const firstName = dbUser.name.split(" ")[0];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-primary-deep">
            Hola, {firstName} 👋
          </h1>
          <p className="text-slate text-sm mt-1">
            Bienvenido a tu panel de Folio
          </p>
        </div>
        {propertyCount > 0 && (
          <Link href="/dashboard/properties/new">
            <Button>
              <Plus size={16} />
              Nueva propiedad
            </Button>
          </Link>
        )}
      </div>

      {/* Empty state */}
      {propertyCount === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-20 px-6 bg-white rounded-2xl border border-stone border-dashed">
          <div className="w-16 h-16 rounded-2xl bg-primary-tint flex items-center justify-center mb-5">
            <Building2 size={32} className="text-primary-mid" />
          </div>
          <h2 className="text-xl font-bold text-primary-deep mb-2">
            Aún no tienes propiedades
          </h2>
          <p className="text-slate text-sm max-w-xs leading-relaxed mb-6">
            Agrega tu primera propiedad. Sube documentos e imágenes y Folio
            extraerá los datos automáticamente con IA.
          </p>
          <Link href="/dashboard/properties/new">
            <Button size="lg">
              <Plus size={18} />
              Agregar primera propiedad
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
