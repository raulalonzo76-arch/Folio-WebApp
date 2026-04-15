import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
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
            Cada propiedad,<br />en su mejor versión.
          </h2>
          <p className="text-primary-tint text-base leading-relaxed max-w-sm">
            Sube tus documentos e imágenes. Folio extrae los datos con IA y
            genera fichas técnicas profesionales en minutos.
          </p>
          <div className="flex flex-wrap gap-2 mt-10">
            {["✦ Extracción automática", "✦ Fichas en PDF", "✦ MiniSite por propiedad", "✦ Listo en <60 seg"].map((p) => (
              <span
                key={p}
                className="text-primary-tint text-xs font-medium px-4 py-2 rounded-full border border-primary-tint/30 bg-white/10"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Login side */}
      <div className="flex items-center justify-center px-6 py-12 bg-canvas">
        <Suspense fallback={<div className="w-full max-w-sm animate-pulse" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
