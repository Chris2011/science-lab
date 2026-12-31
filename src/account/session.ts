import { defineStore } from 'pinia';
import { readonly, ref } from 'vue';
import { AppError, type Result, fail, ok, toAppError } from '@/shared/errors';
import { CAN_SIGN_IN, supabase } from './supabase';

/** Who is signed in, if anyone. Only the id is kept; no name and no email (ADR-009). */
function session() {
  const userId = ref<string | null>(null);
  /** False until the first answer from Supabase, so the button does not flicker on a reload. */
  const known = ref(!CAN_SIGN_IN);

  /** Asks Supabase who is signed in and keeps listening for a change. Does nothing without keys. */
  async function watch(): Promise<void> {
    const client = await supabase();
    if (!client) {
      return;
    }
    const { data } = await client.auth.getSession();
    userId.value = data.session?.user.id ?? null;
    known.value = true;
    client.auth.onAuthStateChange((_event, found) => {
      userId.value = found?.user.id ?? null;
      known.value = true;
    });
  }

  /** Sends the person to GitHub and back. The address to come back to is this page. */
  async function signIn(): Promise<Result<null>> {
    const client = await supabase();
    if (!client) {
      return fail(new AppError('account/off', 'This build cannot sign anyone in.'));
    }
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: window.location.href },
      });
      return error ? fail(new AppError('account/signIn', error.message, { detail: error.message })) : ok(null);
    } catch (error) {
      return fail(toAppError(error, 'account/signIn'));
    }
  }

  /** Signs out. What is in this browser stays. */
  async function signOut(): Promise<Result<null>> {
    const client = await supabase();
    if (!client) {
      return fail(new AppError('account/off', 'This build cannot sign anyone in.'));
    }
    try {
      const { error } = await client.auth.signOut();
      return error ? fail(new AppError('account/signOut', error.message, { detail: error.message })) : ok(null);
    } catch (error) {
      return fail(toAppError(error, 'account/signOut'));
    }
  }

  return { userId: readonly(userId), known: readonly(known), watch, signIn, signOut };
}

export const useSession = defineStore('session', session);
