import { AppError, fail, ok, type Result, toAppError } from '@/shared/errors';
import { clean } from './merging';
import { supabase } from './supabase';
import { EMPTY, type Saved } from './types';

/** One row per person: their id, and what they have solved. Nothing else (ADR-009). */
const TABLE = 'progress';

const noClient = () => new AppError('account/off', 'This build cannot sign anyone in.');

/** Reads the row of the signed-in person. A row that is not there yet is empty progress, not an error. */
export async function load(userId: string): Promise<Result<Saved>> {
  const client = await supabase();
  if (!client) {
    return fail(noClient());
  }
  try {
    const { data, error } = await client.from(TABLE).select('saved').eq('id', userId).maybeSingle();
    if (error) {
      return fail(new AppError('account/load', error.message, { detail: error.message }));
    }
    return ok(data ? clean(data.saved) : EMPTY);
  } catch (error) {
    return fail(toAppError(error, 'account/load'));
  }
}

/** Writes the row of the signed-in person, making it if it is not there. */
export async function save(userId: string, saved: Saved): Promise<Result<null>> {
  const client = await supabase();
  if (!client) {
    return fail(noClient());
  }
  try {
    const { error } = await client.from(TABLE).upsert({ id: userId, saved, changed: new Date().toISOString() });
    if (error) {
      return fail(new AppError('account/save', error.message, { detail: error.message }));
    }
    return ok(null);
  } catch (error) {
    return fail(toAppError(error, 'account/save'));
  }
}

/** Deletes the row. What is in this browser stays; only the copy on the server goes. */
export async function forget(userId: string): Promise<Result<null>> {
  const client = await supabase();
  if (!client) {
    return fail(noClient());
  }
  try {
    const { error } = await client.from(TABLE).delete().eq('id', userId);
    if (error) {
      return fail(new AppError('account/forget', error.message, { detail: error.message }));
    }
    return ok(null);
  } catch (error) {
    return fail(toAppError(error, 'account/forget'));
  }
}
