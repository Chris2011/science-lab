<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import { useTone } from '@/sound/useTone';
import LevelText from '@/topics/LevelText.vue';
import { CELLS, damage, HEARING, hears, regionOf } from './ear';
import { earScene } from './earScene';

const { t, n } = useI18n();
const STEPS = 200;
const step = ref(110);
/** Evenly spread over the octaves, as the ear does it; rounded to two digits. */
const hertz = computed(() => Number((HEARING.min * (HEARING.max / HEARING.min) ** (step.value / STEPS)).toPrecision(2)));
const alive = shallowRef<readonly boolean[]>(Array.from({ length: CELLS }, () => true));
const setup = earScene(() => ({ hertz: hertz.value, alive: alive.value, sounding: true }));
const working = computed(() => hears(alive.value, hertz.value));
const { playing, play, stop, tune } = useTone();
watch(hertz, (now) => tune([now]));
const topic = computed(() => (working.value < 0.7 ? 'damaged' : regionOf(hertz.value)));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-3">
      <SceneView class="h-[44dvh] min-h-64 rounded-box bg-biology lg:h-[58dvh]" :setup="setup" :label="t('senses.earScene')" />
      <p class="text-sm">{{ t('senses.earParts') }}</p>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="step" :label="t('senses.pitch')" :value-text="`${n(hertz)} Hz`" :max="STEPS" />
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" variant="primary" @click="playing ? stop() : play({ frequencies: [hertz], partials: [1] })">
          {{ t(playing ? 'senses.quiet' : 'senses.listen') }}
        </SlButton>
        <SlButton size="sm" @click="alive = damage(alive, hertz, Math.random)">{{ t('senses.tooLoud') }}</SlButton>
        <SlButton size="sm" @click="alive = alive.map(() => true)">{{ t('senses.newEar') }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <dt>{{ t('senses.working') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(working, { style: 'percent' }) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`senses.ear.${topic}.name`) }}</h2>
        <LevelText class="text-lg" :text="`senses.ear.${topic}`" />
      </div>
      <LevelText text="senses.ear.about" />
    </div>
  </div>
</template>
