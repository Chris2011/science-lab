<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlButton, SlRange } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import BeetleField from './BeetleField.vue';
import de from './de.json';
import en from './en.json';
import { firstGeneration, meanOf, nextGeneration, type Shade } from './population';

registerTexts({ en, de });
const { t } = useI18n();

const ground = ref(20);
const hunting = ref(70);
const mutation = ref(8);
const beetles = ref<Shade[]>(firstGeneration(Math.random));
/** Mean colour of every generation so far, 0–1. */
const history = ref([meanOf(beetles.value)]);
const generation = computed(() => history.value.length - 1);
const percent = (share: number) => Math.round(share * 100);

function step() {
  const world = { ground: ground.value / 100, hunting: hunting.value / 100, mutation: mutation.value / 100 };
  beetles.value = nextGeneration(beetles.value, world, Math.random);
  history.value = [...history.value, meanOf(beetles.value)];
}
const { isActive, pause, resume } = useIntervalFn(step, 500, { immediate: false });

function restart() {
  pause();
  beetles.value = firstGeneration(Math.random);
  history.value = [meanOf(beetles.value)];
}

const SHOWN = 60;
const line = computed(() =>
  history.value
    .slice(-SHOWN)
    .map((mean, i) => `${(i / (SHOWN - 1)) * 100},${40 - mean * 40}`)
    .join(' '),
);
</script>

<template>
  <TopicPage topic="evolution">
    <section class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <BeetleField :beetles="beetles" :ground="ground / 100" :label="t('evolution.scene', { mean: percent(meanOf(beetles)), ground })" />
      <div class="flex flex-col gap-5">
        <SlRange v-model="ground" :label="t('evolution.ground')" :value-text="`${ground} %`" />
        <SlRange v-model="hunting" :label="t('evolution.hunting')" :value-text="`${hunting} %`" />
        <SlRange v-model="mutation" :label="t('evolution.mutation')" :value-text="`${mutation} %`" :max="30" />
        <div class="flex flex-wrap gap-2">
          <SlButton variant="primary" @click="isActive ? pause() : resume()">{{
            isActive ? t('evolution.pause') : t('evolution.run')
          }}</SlButton>
          <SlButton :disabled="isActive" @click="step">{{ t('evolution.step') }}</SlButton>
          <SlButton variant="ghost" @click="restart">{{ t('evolution.restart') }}</SlButton>
        </div>
        <div class="flex flex-col gap-1.5">
          <p class="tabular-nums">{{ t('evolution.status', { generation, mean: percent(history.at(-1)!) }) }}</p>
          <svg
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            class="h-28 w-full border-y border-base-300"
            role="img"
            :aria-label="t('evolution.chart')"
          >
            <line
              x1="0"
              x2="100"
              :y1="40 - ground * 0.4"
              :y2="40 - ground * 0.4"
              class="stroke-base-content"
              stroke-dasharray="4 4"
              vector-effect="non-scaling-stroke"
            />
            <polyline :points="line" fill="none" class="stroke-primary" stroke-width="2.5" vector-effect="non-scaling-stroke" />
          </svg>
          <p class="text-sm">{{ t('evolution.chart') }}</p>
        </div>
      </div>
    </section>
  </TopicPage>
</template>
