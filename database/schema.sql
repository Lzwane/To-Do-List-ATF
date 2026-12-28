-- Dent-ED AI database schema (PostgreSQL / Supabase).
-- Run once in the SQL editor of an empty Supabase project.
--
-- Every row belongs to exactly one user. Row level security compares that owner
-- with the signed-in user, so one account can never read or change another's
-- data, even with hand-written API requests.

CREATE TABLE public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Target for the composite foreign key on items.
  UNIQUE (id, user_id)
);

CREATE TABLE public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  text text NOT NULL CHECK (char_length(btrim(text)) BETWEEN 1 AND 500),
  done boolean NOT NULL DEFAULT false,
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- An item can only sit in a list owned by the same user.
  FOREIGN KEY (list_id, user_id) REFERENCES public.lists (id, user_id) ON DELETE CASCADE
);

CREATE INDEX lists_user_id_created_at_idx ON public.lists (user_id, created_at);
CREATE INDEX items_list_id_user_id_idx ON public.items (list_id, user_id);
CREATE INDEX items_user_id_idx ON public.items (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lists, public.items TO authenticated;
GRANT ALL ON public.lists, public.items TO service_role;

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own lists" ON public.lists
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users manage their own items" ON public.items
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Lists with their item counts. security_invoker keeps the policies above in force.
CREATE VIEW public.list_summaries WITH (security_invoker = true) AS
  SELECT
    l.id,
    l.name,
    l.created_at,
    count(i.id) FILTER (WHERE NOT i.done)::int AS open_count,
    count(i.id)::int AS total_count
  FROM public.lists l
  LEFT JOIN public.items i ON i.list_id = l.id AND i.user_id = l.user_id
  GROUP BY l.id;

REVOKE ALL ON public.list_summaries FROM anon;
GRANT SELECT ON public.list_summaries TO authenticated, service_role;
