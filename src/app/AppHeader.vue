<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { LEVELS, type Locale, useSettings } from '@/settings/settings';
import { SlButton, SlChoice, SlIcon, SlIconButton, SlSelect } from '@/shared/ui';
import { SUBJECTS } from '@/topics/topics';

const { t } = useI18n();
const settings = useSettings();
const levels = computed(() => LEVELS.map((value) => ({ value, label: t(`level.${value}`) })));
const LOCALES: { value: Locale; label: string }[] = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
];
</script>

<template>
  <header class="border-b border-base-300">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-3 py-3 sm:px-4">
      <SlButton to="/" variant="bare" class="text-lg font-extrabold">{{ t('home.title') }}</SlButton>
      <nav :aria-label="t('nav.label')" class="flex flex-wrap gap-x-4">
        <SlButton
          v-for="subject in SUBJECTS"
          :key="subject"
          variant="bare"
          class="py-1 underline-offset-4 hover:underline"
          :to="`/#${subject}`"
        >
          {{ t(`subjects.${subject}`) }}
        </SlButton>
        <SlButton variant="bare" class="py-1 underline-offset-4 hover:underline" to="/exercises">{{
          t('topics.exercises.title')
        }}</SlButton>
        <SlButton variant="bare" class="py-1 underline-offset-4 hover:underline" to="/index">{{ t('nav.register') }}</SlButton>
        <SlButton variant="bare" class="py-1 underline-offset-4 hover:underline" to="/pubchem">{{ t('nav.pubchem') }}</SlButton>
      </nav>
      <div class="flex flex-wrap items-center gap-1 sm:ml-auto sm:gap-2">
        <SlChoice v-model="settings.level" :label="t('level.label')" :options="levels" />
        <SlSelect v-model="settings.locale" size="sm" :label="t('nav.language')" :options="LOCALES" />
        <SlIconButton :label="settings.dark ? t('home.lightTheme') : t('home.darkTheme')" size="sm" @click="settings.toggleTheme()">
          <SlIcon :name="settings.dark ? 'sun' : 'moon'" :size="18" />
        </SlIconButton>
      </div>
    </div>
  </header>
</template>
