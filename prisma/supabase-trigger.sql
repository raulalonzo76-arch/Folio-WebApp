-- ============================================================
-- FOLIO — Supabase Trigger: Auto-crear organization + user
-- ============================================================
-- Ejecutar este SQL en Supabase Dashboard → SQL Editor
-- después de correr `prisma db push`.
-- ============================================================

-- 1. Función que crea org + user en public cuando se registra
--    un nuevo usuario en auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_org_id uuid;
  user_name  text;
BEGIN
  -- Obtener nombre del metadata de Supabase Auth
  user_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1)
  );

  -- Crear organización individual para el broker
  INSERT INTO public.organizations (name, type, contact_email)
  VALUES (user_name, 'individual', NEW.email)
  RETURNING id INTO new_org_id;

  -- Crear registro de usuario en public.users
  INSERT INTO public.users (id, org_id, name, email, role, plan, plan_active)
  VALUES (
    NEW.id,
    new_org_id,
    user_name,
    NEW.email,
    'admin',
    'per_use',
    true
  );

  RETURN NEW;
END;
$$;

-- 2. Trigger que dispara la función tras cada INSERT en auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- RLS — Row Level Security en todas las tablas
-- ============================================================
-- Habilitar RLS
ALTER TABLE public.organizations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sheets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions   ENABLE ROW LEVEL SECURITY;

-- Helper function: obtiene el org_id del usuario autenticado
CREATE OR REPLACE FUNCTION public.current_user_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT org_id FROM public.users WHERE id = auth.uid();
$$;

-- ── organizations ──
CREATE POLICY "org_select_own" ON public.organizations
  FOR SELECT USING (id = public.current_user_org_id());

CREATE POLICY "org_update_own" ON public.organizations
  FOR UPDATE USING (id = public.current_user_org_id());

-- ── users ──
CREATE POLICY "users_select_same_org" ON public.users
  FOR SELECT USING (org_id = public.current_user_org_id());

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- ── properties ──
CREATE POLICY "properties_all_own_org" ON public.properties
  FOR ALL USING (org_id = public.current_user_org_id());

-- ── developments ──
CREATE POLICY "developments_all_own_org" ON public.developments
  FOR ALL USING (org_id = public.current_user_org_id());

-- ── files ──
CREATE POLICY "files_all_own_org" ON public.files
  FOR ALL USING (org_id = public.current_user_org_id());

-- ── sheets ──
CREATE POLICY "sheets_all_own_org" ON public.sheets
  FOR ALL USING (org_id = public.current_user_org_id());

-- ── transactions ──
CREATE POLICY "transactions_select_own_org" ON public.transactions
  FOR SELECT USING (org_id = public.current_user_org_id());


-- ============================================================
-- Índices adicionales (los que Prisma no crea automáticamente)
-- ============================================================
CREATE UNIQUE INDEX IF NOT EXISTS idx_properties_public_slug ON public.properties(public_slug);
CREATE INDEX IF NOT EXISTS idx_properties_org_status ON public.properties(org_id, status);
CREATE INDEX IF NOT EXISTS idx_sheets_property_version ON public.sheets(property_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_files_property ON public.files(property_id);
CREATE INDEX IF NOT EXISTS idx_files_development ON public.files(development_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_org ON public.users(org_id);

-- ============================================================
-- CHECK constraint en files (property_id XOR development_id)
-- ============================================================
ALTER TABLE public.files
  ADD CONSTRAINT files_property_or_development_check
  CHECK (
    (property_id IS NULL) != (development_id IS NULL)
  );
