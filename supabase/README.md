# Setting up the accounts

Signing in is optional: without the two keys below the app has no accounts at all, and everything works as
it did before (ADR-009). To switch them on:

1. Make a project at [supabase.com](https://supabase.com/). The free plan is enough.
2. In the SQL editor, run [`schema.sql`](schema.sql). It makes the one table and the rules that let each
   person reach only their own row.
3. Under Authentication › Providers, switch GitHub on and enter the client id and secret of a
   [GitHub OAuth app](https://github.com/settings/developers). Its callback URL is the one Supabase shows.
4. Under Authentication › URL Configuration, add the address of the published site to the redirect URLs.
5. Put the project URL and the anonymous key into the build:
   - locally, in a `.env.local` file (it is not committed);
   - for the published site, as repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, which
     `.github/workflows/pages.yml` passes to the build.

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<the anon key>
```

The anonymous key is in the build and anyone can read it. That is how Supabase is meant to be used: the
row-level rules of step 2, not the key, are what keep one person out of another's row.

A free project is paused after a week without use. The app survives that, because the browser holds the
progress and the server is only a copy.
