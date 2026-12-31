<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { findSubstance } from '@/substances/substances';
import { registerSubstanceTexts } from '@/substances/substanceTexts';
import ZoomViewer from '@/substances/ZoomViewer.vue';
import { SUBJECTS } from '@/topics/topics';
import AccountPanel from '@/account/AccountPanel.vue';
import ProgressReset from '@/settings/ProgressReset.vue';
import ExerciseList from './ExerciseList.vue';
import PathList from './PathList.vue';
import SubjectTopics from './SubjectTopics.vue';

registerSubstanceTexts();
const { t } = useI18n();
const water = findSubstance('water')!;
</script>

<template>
  <div class="flex flex-col gap-10">
    <section class="flex flex-col gap-4">
      <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">{{ t('home.headline') }}</h1>
      <p class="max-w-prose text-lg">{{ t('home.lead') }}</p>
      <ZoomViewer :substance="water" />
      <SlButton to="/chemistry/inside" variant="primary" class="self-start">{{ t('home.more') }}</SlButton>
    </section>
    <PathList />
    <ExerciseList />
    <SubjectTopics v-for="subject in SUBJECTS" :key="subject" :subject="subject" />
    <AccountPanel />
    <ProgressReset />
  </div>
</template>
