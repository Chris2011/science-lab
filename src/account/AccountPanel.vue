<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlButton } from '@/shared/ui';
import de from './de.json';
import en from './en.json';
import { useSession } from './session';
import { forget } from './store';
import { CAN_SIGN_IN } from './supabase';
import { sync } from './syncing';

/**
 * Signing in with GitHub, so the progress follows someone to another device. Without the keys of the build
 * this shows nothing at all (ADR-009).
 */
registerTexts({ en, de });
const { t } = useI18n();
const session = useSession();
const busy = ref(false);
const problem = ref('');
const synced = ref(false);

onMounted(() => {
  void session.watch();
});

/** Merges both copies. Called after signing in, and by the button. */
async function bringTogether() {
  if (!session.userId) {
    return;
  }
  busy.value = true;
  problem.value = '';
  const done = await sync(session.userId);
  busy.value = false;
  if (done.ok) {
    synced.value = true;
  } else {
    problem.value = done.error.message;
  }
}

async function signIn() {
  busy.value = true;
  problem.value = '';
  const done = await session.signIn();
  busy.value = false;
  if (!done.ok) {
    problem.value = done.error.message;
  }
}

async function signOut() {
  busy.value = true;
  const done = await session.signOut();
  busy.value = false;
  synced.value = false;
  if (!done.ok) {
    problem.value = done.error.message;
  }
}

/** Deletes the row on the server. What is in this browser stays. */
async function deleteServerCopy() {
  if (!session.userId) {
    return;
  }
  busy.value = true;
  const done = await forget(session.userId);
  busy.value = false;
  problem.value = done.ok ? '' : done.error.message;
  if (done.ok) {
    synced.value = false;
  }
}
</script>

<template>
  <section v-if="CAN_SIGN_IN" class="flex flex-col items-start gap-3">
    <h2 class="text-2xl font-bold">{{ t('account.title') }}</h2>

    <template v-if="session.known && !session.userId">
      <p class="max-w-prose">{{ t('account.lead') }}</p>
      <p class="max-w-prose text-sm opacity-80">{{ t('account.whatLeaves') }}</p>
      <SlButton :disabled="busy" @click="signIn">{{ t('account.signIn') }}</SlButton>
    </template>

    <template v-else-if="session.userId">
      <p class="max-w-prose">{{ t('account.signedIn') }}</p>
      <div class="flex flex-wrap gap-2">
        <SlButton :disabled="busy" @click="bringTogether">{{ t('account.sync') }}</SlButton>
        <SlButton variant="ghost" :disabled="busy" @click="signOut">{{ t('account.signOut') }}</SlButton>
        <SlButton variant="outline" :disabled="busy" @click="deleteServerCopy">{{ t('account.forget') }}</SlButton>
      </div>
      <SlAlert v-if="synced" tone="success">{{ t('account.synced') }}</SlAlert>
    </template>

    <SlAlert v-if="problem" tone="error">{{ problem }}</SlAlert>
  </section>
</template>
