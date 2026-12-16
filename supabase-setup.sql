-- ============================================================================
-- supabase-setup.sql — guestbook backend for the "Notes to the Author" chapter
-- ----------------------------------------------------------------------------
-- Run this in your Supabase project's SQL editor (SQL -> New query -> Run).
-- It creates the `notes` table, locks it down with row-level security so that:
--   * ANYONE (the public anon key) can INSERT a note, but
--   * only APPROVED notes can be READ.
-- You approve notes yourself by flipping `approved` to true in the Table editor.
--
-- Built with AI (Claude) per Atin Mathur's "open book" rebuild spec.
-- ============================================================================

-- 1. Table ------------------------------------------------------------------
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  message     text not null check (char_length(message) <= 200),
  name        text,
  role        text,
  created_at  timestamptz not null default now(),
  approved    boolean not null default false
);

-- 2. Enable row-level security ---------------------------------------------
alter table public.notes enable row level security;

-- 3. Policies ---------------------------------------------------------------
-- Anyone (anon) may read ONLY approved notes.
drop policy if exists "read approved notes" on public.notes;
create policy "read approved notes"
  on public.notes
  for select
  to anon, authenticated
  using (approved = true);

-- Anyone (anon) may insert a note, but may NOT set approved = true themselves.
drop policy if exists "anyone can submit a note" on public.notes;
create policy "anyone can submit a note"
  on public.notes
  for insert
  to anon, authenticated
  with check (approved = false);

-- 4. Seed notes (PLACEHOLDERS — replace or delete these before going live) --
insert into public.notes (message, name, role, approved) values
  ('[SEED NOTE 1 — replace me]', 'Placeholder Visitor', 'Recruiter at [COMPANY]', true),
  ('[SEED NOTE 2 — replace me]', null, null, true),
  ('[SEED NOTE 3 — replace me]', 'Placeholder Visitor', null, true);
