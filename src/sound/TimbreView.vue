<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type IntervalId, INTERVALS, PARTIALS, partialsOf, swing, type WaveId, WAVES } from './sound';
import { useTone } from './useTone';

const { t, n } = useI18n();
const BASE = 220;
/** Strength of each partial in percent; the sign turns a partial upside down. */
const strengths = reactive(partialsOf('sine').map((strength) => strength * 100));
const signs = ref(partialsOf('sine').map(() => 1));
const interval = ref<IntervalId>('none');
const intervals = computed(() => (Object.keys(INTERVALS) as IntervalId[]).map((value) => ({ value, label: t(`sound.interval.${value}`) })));
function choose(wave: WaveId) {
  const partials = partialsOf(wave);
  signs.value = partials.map((strength) => (strength < 0 ? -1 : 1));
  Object.assign(
    strengths,
    partials.map((strength) => Math.round(Math.abs(strength) * 100)),
  );
}
const partials = computed(() => strengths.map((strength, i) => (strength / 100) * signs.value[i]!));
const silent = computed(() => partials.value.every((strength) => strength === 0));
const frequencies = computed(() => (interval.value === 'none' ? [BASE] : [BASE, BASE * INTERVALS[interval.value]]));

const { playing, play, stop } = useTone();
const tone = computed(() => ({ frequencies: frequencies.value, partials: partials.value }));
watch(tone, (now) => {
  if (silent.value) {
    stop();
  } else if (playing.value) {
    play(now);
  }
});

const WIDTH = 150;
const HEIGHT = 56;
/** Swings of the lower tone in the picture; a beat needs a hundred of them for one round. */
const swings = computed(() => (interval.value === 'beat' ? 100 : 4));
const curve = computed(() => {
  const second = INTERVALS[interval.value];
  const steps = swings.value * 40;
  const values = Array.from({ length: steps + 1 }, (_, i) => {
    const phase = (i / steps) * swings.value;
    return swing(partials.value, phase) + (second > 0 ? swing(partials.value, phase * second) : 0);
  });
  const most = Math.max(...values.map(Math.abs), 0.01);
  return values
    .map((value, i) => `${((i / steps) * WIDTH).toFixed(2)},${(HEIGHT / 2 - (value / most) * (HEIGHT / 2 - 2)).toFixed(2)}`)
    .join(' ');
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-5">
      <svg
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        role="img"
        class="w-full rounded-box bg-base-200 text-base-content"
        :aria-label="t('sound.shape')"
      >
        <line x1="0" :x2="WIDTH" :y1="HEIGHT / 2" :y2="HEIGHT / 2" stroke="currentColor" stroke-width="0.3" opacity="0.4" />
        <polyline
          :points="curve"
          fill="none"
          class="stroke-primary"
          :stroke-width="interval === 'beat' ? 0.35 : 1.1"
          stroke-linejoin="round"
        />
      </svg>
      <div class="flex flex-wrap gap-2" role="group" :aria-label="t('sound.wave.label')">
        <SlButton v-for="(_, wave) in WAVES" :key="wave" size="sm" @click="choose(wave)">{{ t(`sound.wave.${wave}`) }}</SlButton>
      </div>
      <div class="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <SlRange
          v-for="k in PARTIALS"
          :key="k"
          v-model="strengths[k - 1]!"
          :label="t('sound.partial', { hertz: n(BASE * k) })"
          :value-text="`${n(strengths[k - 1]!)} %`"
        />
      </div>
    </div>
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center gap-3">
        <SlButton variant="primary" size="sm" :disabled="silent" @click="playing ? stop() : play(tone)">
          {{ t(playing ? 'sound.stop' : 'sound.play') }}
        </SlButton>
        <span class="text-sm">{{ t('sound.quiet') }}</span>
      </div>
      <LevelText class="text-lg" text="sound.timbre" />
      <h2 class="text-xl font-bold">{{ t('sound.interval.label') }}</h2>
      <SlChoice v-model="interval" :label="t('sound.interval.label')" :options="intervals" />
      <div class="min-h-32" aria-live="polite">
        <LevelText class="text-lg" :text="`sound.together.${interval}`" />
      </div>
    </div>
  </div>
</template>
