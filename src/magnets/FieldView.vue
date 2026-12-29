<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { fieldScene } from './fieldScene';
import { EARTH, fieldAt, LENGTH, middleField, RADIUS, type SourceId, SOURCES } from './magnets';

const { t, n } = useI18n();
const state = reactive<{ source: SourceId; current: number; compasses: boolean }>({ source: 'magnet', current: 2, compasses: false });
const middle = computed(() => middleField(state.source, state.current));
const setup = fieldScene({
  get source() {
    return state.source;
  },
  get middle() {
    return middle.value;
  },
  get compasses() {
    return state.compasses;
  },
});
const sources = computed(() => SOURCES.map((value) => ({ value, label: t(`magnets.source.${value}`) })));
const situation = computed(() => (middle.value === 0 ? 'off' : state.source));

/** T at the end of the magnet, on its axis. */
const END = fieldAt(LENGTH / RADIUS / 2, 0)[0];
const atEnd = computed(() => Math.abs(middle.value) * END);
const rounded = (value: number) => n(value, { maximumSignificantDigits: 2 });
const strength = computed(() => (atEnd.value >= 0.1 ? `${rounded(atEnd.value)} T` : `${rounded(atEnd.value * 1000)} mT`));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView
      class="h-[44dvh] min-h-72 rounded-box bg-physics lg:h-[60dvh]"
      :setup="setup"
      :label="t('magnets.scene', { source: t(`magnets.source.${state.source}`), strength })"
    />
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.source" :label="t('magnets.source.label')" :options="sources" />
      <SlRange
        v-if="state.source !== 'magnet'"
        v-model="state.current"
        :label="t('magnets.current')"
        :value-text="`${n(state.current)} A`"
        :min="-5"
        :max="5"
        :step="0.1"
      />
      <SlToggle v-model="state.compasses" :label="t('magnets.compasses')" />
      <div>
        <p class="text-4xl font-extrabold tabular-nums">{{ strength }}</p>
        <p>{{ t('magnets.atEnd', { times: rounded(atEnd / EARTH) }) }}</p>
      </div>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`magnets.field.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`magnets.field.${situation}`" />
      </div>
    </div>
  </div>
</template>
