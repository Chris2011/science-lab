<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { after, AT, BURST, insideAt, situationOf, stepAt, STEPS, WATCH } from './phage';
import { phageScene } from './phageScene';

const { t, n } = useI18n();
const minutes = ref(0);
const inside = computed(() => insideAt(minutes.value));
const step = computed(() => stepAt(minutes.value));
const setup = phageScene(() => ({ minutes: minutes.value, step: step.value, inside: inside.value }));
const situation = computed(() => situationOf(minutes.value));
const rounds = computed(() => [1, 2, 3].map((round) => ({ round, ...after(round, 1e9) })));
const count = (value: number) => n(value, { notation: value >= 1e5 ? 'scientific' : 'standard', maximumFractionDigits: 1 });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[54dvh]" :setup="setup" :label="t('microbes.phageScene')" />
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="minutes"
        :label="t('microbes.sinceArrival')"
        :value-text="t('microbes.minutes', { count: n(minutes) })"
        :max="WATCH"
      />
      <ol class="flex flex-col gap-1">
        <li v-for="one in STEPS" :key="one" class="flex justify-between gap-4" :class="one === step && 'font-bold'">
          <span>{{ t(`microbes.step.${one}.name`) }}</span>
          <span class="tabular-nums">{{ t('microbes.minutes', { count: n(AT[one]) }) }}</span>
        </li>
      </ol>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('microbes.plans') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(inside.plans) }}</dd>
        <dt>{{ t('microbes.built') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(inside.built) }}</dd>
        <dt>{{ t('microbes.setFree') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(inside.free) }}</dd>
      </dl>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm">
        <template v-for="one in rounds" :key="one.round">
          <dt>{{ t('microbes.round', { count: n(one.round) }) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ count(one.viruses) }}</dd>
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`microbes.step.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`microbes.step.${situation}`" />
      </div>
      <LevelText :text="'microbes.step.about'" />
      <p class="text-sm">{{ t('microbes.burst', { count: n(BURST) }) }}</p>
    </div>
  </div>
</template>
