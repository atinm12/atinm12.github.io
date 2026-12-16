/*
 * config.js — Supabase connection for the guestbook ("Notes to the Author").
 *
 * Fill these two values in from your Supabase project (Settings -> API):
 *   - [SUPABASE_URL]      e.g. https://abcdefgh.supabase.co
 *   - [SUPABASE_ANON_KEY] the public anon key (safe to ship; row-level security
 *                         protects the data — see supabase-setup.sql)
 *
 * Until BOTH are filled in, the site runs in "local" mode: it shows the seed
 * notes from content.js and the note form shows a friendly "coming soon" message.
 *
 * Built with AI (Claude) per Atin Mathur's "open book" rebuild spec.
 */
window.SITE_CONFIG = {
  SUPABASE_URL: "[SUPABASE_URL]",
  SUPABASE_ANON_KEY: "[SUPABASE_ANON_KEY]"
};
