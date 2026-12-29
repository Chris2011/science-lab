<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { passingScene } from './passingScene';
import { MEDIA, partialsOf, shiftAhead, shiftBehind, shiftPassing } from './sound';
import { useTone } from './useTone';

const { t, n } = useI18n();
/** km/h */
const speed = ref(120);
const mach = computed(() => speed.value / 3.6 / MEDIA.air);
const setup = passingScene(() => mach.value);
const SIREN = 440;
const situation = computed(() => {
  if (speed.value === 0) {
    return 'still';
  }
  if (mach.value < 0.98) {
    return 'moving';
  }
  return mach.value <= 1.02 ? 'barrier' : 'boom';
});
const hertz = (value: number) => `${n(value, { maximumFractionDigits: 0 })} Hz`;
const ahead = computed(() => (mach.value < 0.98 ? hertz(SIREN * shiftAhead(mach.value)) : t('sound.nothing')));
const behind = computed(() => hertz(SIREN * shiftBehind(mach.value)));
const angle = computed(() =>
  mach.value > 1.02 ? n((Math.asin(1 / mach.value) * 180) / Math.PI, { maximumFractionDigits: 0 }) : undefined,
);

const { playing, glide, stop } = useTone();
watch(speed, stop);
/** Four seconds beside the road, ten metres away. */
function listen() {
  const seconds = 4;
  const curve = Array.from({ length: 200 }, (_, i) => SIREN * shiftPassing(speed.value / 3.6, 10, (i / 199 - 0.5) * seconds));
  glide(curve, partialsOf('sawtooth').slice(0, 5), seconds);
}
const PLACES = { bicycle: 25, ambulance: 100, train: 300, airliner: 900, fighter: 1800 } as const;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView
      class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[58dvh]"
      :setup="setup"
      :label="t('sound.circles', { speed: n(speed) })"
    />
    <div class="flex flex-col gap-5">
      <SlRange v-model="speed" :label="t('sound.speed')" :value-text="`${n(speed)} km/h`" :max="1800" :step="5" />
      <div class="flex flex-wrap gap-2" role="group" :aria-label="t('sound.source.label')">
        <SlButton v-for="(kilometres, id) in PLACES" :key="id" size="sm" @click="speed = kilometres">{{
          t(`sound.source.${id}`)
        }}</SlButton>
      </div>
      <dl class="grid grid-cols-2 gap-4 tabular-nums">
        <div>
          <dt class="text-sm">{{ t('sound.behind') }}</dt>
          <dd class="text-3xl font-extrabold">{{ behind }}</dd>
        </div>
        <div>
          <dt class="text-sm">{{ t('sound.ahead') }}</dt>
          <dd class="text-3xl font-extrabold">{{ ahead }}</dd>
        </div>
      </dl>
      <p>{{ t('sound.siren', { hertz: hertz(SIREN), mach: n(mach, { maximumFractionDigits: 2 }) }) }}</p>
      <SlButton class="self-start" variant="primary" size="sm" :disabled="mach >= 0.98" @click="playing ? stop() : listen()">
        {{ t(playing ? 'sound.stop' : 'sound.pass') }}
      </SlButton>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`sound.moving.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`sound.moving.${situation}`" />
        <p v-if="angle">{{ t('sound.cone', { angle }) }}</p>
      </div>
    </div>
  </div>
</template>
