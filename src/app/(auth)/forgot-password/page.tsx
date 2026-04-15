"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
    });

    if (error) {
      setError("No pudimos enviar el correo. Verifica la dirección e intenta de nuevo.");
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-serif text-3xl text-primary-deep mb-4">
            Folio<span className="text-primary-mid">.</span>
          </div>
          <h1 className="text-2xl font-bold text-primary-deep">Recuperar contraseña</h1>
          <p className="text-slate text-sm mt-1">
            Te enviamos un enlace para restablecer tu contraseña
          </p>
        </div>

        <div className="bg-white rounded-xl border border-stone shadow-sm p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-primary-tint flex items-center justify-center mx-auto mb-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1B3D2F" strokeWidth="2.5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className="text-primary-deep font-medium mb-1">Correo enviado</p>
              <p className="text-slate text-sm">
                Si <strong>{email}</strong> tiene una cuenta en Folio, recibirás el enlace en los próximos minutos.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              {error && (
                <p className="text-sm text-destructive bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Enviando…" : "Enviar enlace"}
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-slate mt-5">
          <Link href="/login" className="text-primary-mid font-medium hover:underline">
            ← Volver al login
          </Link>
        </p>
      </div>
    </div>
  );
}
