"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { UserProfile } from "@/types";
import {
  LogOut,
  Settings,
  ChevronDown,
  User,
} from "lucide-react";
import { useState } from "react";

interface NavbarProps {
  user: UserProfile;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const supabase = createClient();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-16 bg-primary-deep border-b border-primary-mid/30 flex items-center px-6 gap-4 sticky top-0 z-40">
      {/* Logo */}
      <Link
        href="/dashboard"
        className="font-serif text-2xl text-white shrink-0"
      >
        Folio<span className="text-primary-light">.</span>
      </Link>

      <div className="flex-1" />

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 text-white/90 hover:text-white transition-colors"
        >
          {/* Avatar */}
          {user.avatar_url ? (
            <Image
              src={user.avatar_url}
              alt={user.name}
              width={32}
              height={32}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-mid flex items-center justify-center text-white text-xs font-semibold">
              {initials}
            </div>
          )}
          <span className="text-sm font-medium hidden sm:block max-w-[160px] truncate">
            {user.name}
          </span>
          <ChevronDown size={14} className="opacity-70" />
        </button>

        {/* Dropdown */}
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 top-11 z-50 w-52 bg-white rounded-xl border border-stone shadow-lg py-1 overflow-hidden">
              <div className="px-4 py-3 border-b border-stone">
                <p className="text-sm font-medium text-primary-deep truncate">
                  {user.name}
                </p>
                <p className="text-xs text-slate truncate">{user.email}</p>
              </div>

              <Link
                href="/dashboard/settings/profile"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-primary-deep hover:bg-canvas transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <User size={15} />
                Mi perfil
              </Link>

              <Link
                href="/dashboard/settings"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-primary-deep hover:bg-canvas transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                <Settings size={15} />
                Configuración
              </Link>

              <div className="border-t border-stone mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-destructive hover:bg-red-50 transition-colors"
                >
                  <LogOut size={15} />
                  Cerrar sesión
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
