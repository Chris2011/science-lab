<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import { stateAt, sublimates } from './browsing';
import { glassScene } from './glassScene';
import type { Substance } from './substances';
import { temperatureRange } from './substances';

/** The substance in a glass, at a temperature the reader sets. */
const { substance } = defineProps<{ substance: Substance }>();
const { t, n } = useI18n();
const span = computed(() => temperatureRange(substance));
const celsius = ref(20);
const setup = glassScene(() => ({ substance, celsius: celsius.value }));
const state = computed(() => stateAt(substance, celsius.value));
const degrees = (value: number) => `${n(Math.round(value))} °C`;

/** The points one can jump to, so nobody has to hunt for them with the slider. */
const points = computed(() =>
  [
    { id: 'melts', at: substance.melts },
    { id: 'boils', at: sublimates(substance) ? null : substance.boils },
    { id: 'decomposes', at: substance.decomposes ?? null },
  ].filter((one): one is { id: string; at: number } => one.at !== null),
);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[52dvh]" :setup="setup" :label="t('substances.glassScene')" />
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="celsius"
        :label="t('substances.temperature')"
        :value-text="degrees(celsius)"
        :min="span.min"
        :max="span.max"
        :step="1"
      />
      <div class="flex flex-wrap gap-2">
        <SlButton v-for="point in points" :key="point.id" size="sm" variant="ghost" @click="celsius = point.at">
          {{ t(`substances.jump.${point.id}`, { degrees: degrees(point.at) }) }}
        </SlButton>
      </div>
      <div class="flex min-h-32 flex-col gap-2" aria-live="polite">
        <h3 class="text-2xl font-bold">{{ t(`substances.state.${state}`) }}</h3>
        <p>{{ t(`substances.about.${state}`) }}</p>
      </div>
      <p v-if="sublimates(substance)" class="text-sm opacity-80">{{ t('substances.neverLiquid') }}</p>
    </div>
  </div>
</template>
