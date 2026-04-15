"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message === "User already registered"
        ? "Este correo ya está registrado. Intenta iniciar sesión."
        : "Error al crear la cuenta. Intenta de nuevo.");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  async function handleGoogleRegister() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError("Error al conectar con Google. Intenta de nuevo.");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas px-6">
        <div className="bg-white rounded-xl border border-stone shadow-sm p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-primary-tint flex items-center justify-center mx-auto mb-5">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1B3D2F" strokeWidth="2.5">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-primary-deep mb-2">Revisa tu correo</h2>
          <p className="text-slate text-sm leading-relaxed">
            Enviamos un enlace de confirmación a <strong className="text-primary-deep">{email}</strong>.
            Haz clic en él para activar tu cuenta.
          </p>
          <Link href="/login">
            <Button variant="outline" className="mt-6">Ir al login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Brand side */}
      <div className="hidden md:flex flex-col justify-center px-16 bg-primary-deep relative overflow-hidden">
        <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-primary-mid/25" />
        <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-accent-deep/12" />
        <div className="relative z-10">
          <div className="font-serif text-4xl text-white mb-4">
            Folio<span className="text-primary-light">.</span>
          </div>
          <h2 className="text-3xl font-bold text-white leading-tight mb-5">
            Empieza gratis.<br />Escala cuando quieras.
          </h2>
          <p className="text-primary-tint text-base leading-relaxed max-w-sm">
            Crea tu cuenta en menos de un minuto y genera tu primera ficha técnica hoy.
          </p>
        </div>
      </div>

      {/* Register side */}
      <div className="flex items-center justify-center px-6 py-12 bg-canvas">
        <div className="w-full max-w-sm">
          <div className="md:hidden font-serif text-3xl text-primary-deep text-center mb-2">
            Folio<span className="text-primary-mid">.</span>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-primary-deep">Crea tu cuenta</h1>
            <p className="text-slate text-sm mt-1">Es gratis para empezar</p>
          </div>

          <div className="bg-white rounded-xl border border-stone shadow-sm p-8">
            <Button
              variant="outline"
              className="w-full mb-5"
              onClick={handleGoogleRegister}
              disabled={loading}
            >
              <GoogleIcon />
              Registrarse con Google
            </Button>

            <div className="flex items-center gap-3 mb-5 text-slate text-xs">
              <div className="flex-1 h-px bg-stone" />
              o con email
              <div className="flex-1 h-px bg-stone" />
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Nombre completo</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Carlos Méndez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="carlos@broker.mx"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creando cuenta…" : "Crear cuenta"}
              </Button>
            </form>
          </div>

          <p className="text-center text-sm text-slate mt-5">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-primary-mid font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.185l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" />
      <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  );
}
