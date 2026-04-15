import { redirect } from "next/navigation";

// La landing page pública se construye en Fase 10.
// Por ahora redirige al login.
export default function RootPage() {
  redirect("/login");
}
