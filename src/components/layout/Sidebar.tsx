"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Building2, Settings } from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Propiedades",
    href: "/dashboard/properties",
    icon: Building2,
  },
  {
    label: "Configuración",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-stone flex flex-col h-full">
      <nav className="flex-1 py-4 px-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate px-3 mb-2">
          Principal
        </p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-tint text-primary-deep"
                      : "text-slate hover:bg-canvas hover:text-primary-deep"
                  )}
                >
                  <item.icon
                    size={17}
                    className={active ? "text-primary-mid" : ""}
                  />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Plan badge at bottom */}
      <div className="p-4 border-t border-stone">
        <div className="bg-accent-tint rounded-lg px-3 py-2.5">
          <p className="text-xs font-semibold text-accent-deep uppercase tracking-wider">
            Plan Por Uso
          </p>
          <p className="text-xs text-primary-deep/70 mt-0.5">
            $99 MXN por ficha
          </p>
          <Link
            href="/dashboard/settings/billing"
            className="text-xs text-accent-deep font-medium hover:underline mt-1 block"
          >
            Ver planes →
          </Link>
        </div>
      </div>
    </aside>
  );
}
