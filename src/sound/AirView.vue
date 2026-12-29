<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { airScene } from './airScene';
import { HIGHEST, LISTENERS, LOUDNESS, LOWEST, MEDIA, type MediumId } from './sound';
import { useTone } from './useTone';

const { t, n } = useI18n();
/** `power`: the frequency in Hz as power of ten, because we hear in multiples. */
const state = reactive<{ power: number; loudness: number; medium: MediumId }>({ power: Math.log10(440), loudness: 60, medium: 'air' });
const frequency = computed(() => 10 ** state.power);
const { playing, play, stop, tune } = useTone();
/** More than this no loudspeaker gives and nobody hears. */
const audible = computed(() => frequency.value >= 20 && frequency.value <= 20_000);
watch(frequency, (now) => {
  if (!audible.value) {
    stop();
  } else {
    tune([now]);
  }
});
const setup = airScene({
  get waves() {
    return 1 + ((state.power - Math.log10(LOWEST)) / Math.log10(HIGHEST / LOWEST)) * 8;
  },
  get loudness() {
    return state.loudness / 100;
  },
  on: true,
});
const media = computed(() => (Object.keys(MEDIA) as MediumId[]).map((value) => ({ value, label: t(`sound.medium.${value}`) })));
const digits = { maximumSignificantDigits: 3 } as const;
const hertz = computed(() => (frequency.value < 1000 ? `${n(frequency.value, digits)} Hz` : `${n(frequency.value / 1000, digits)} kHz`));
const length = computed(() => {
  const metres = MEDIA[state.medium] / frequency.value;
  if (metres >= 1) {
    return `${n(metres, digits)} m`;
  }
  return metres >= 0.01 ? `${n(metres * 100, digits)} cm` : `${n(metres * 1000, digits)} mm`;
});
const range = computed(() => {
  if (frequency.value < 20) {
    return 'infra';
  }
  return frequency.value > 20_000 ? 'ultra' : 'audible';
});
const share = (hz: number) => Math.min(1, (Math.log10(hz) - Math.log10(LOWEST)) / Math.log10(HIGHEST / LOWEST)) * 100;
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div class="flex flex-col gap-4">
        <SceneView class="h-[36dvh] min-h-64 rounded-box bg-physics lg:h-[44dvh]" :setup="setup" :label="t('sound.tube')" />
        <section class="flex flex-col gap-2">
          <h2 class="text-xl font-bold">{{ t('sound.who') }}</h2>
          <ul class="flex flex-col gap-1.5">
            <li v-for="{ id, from, to } in LISTENERS" :key="id" class="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm">
              <span :class="{ 'font-bold': frequency >= from && frequency <= to }">
                {{ t(`sound.listener.${id}`) }}
                <span class="sr-only">{{ t(frequency >= from && frequency <= to ? 'sound.hears' : 'sound.deaf') }}</span>
              </span>
              <span class="relative h-4 rounded-full bg-base-300" aria-hidden="true">
                <span
                  class="absolute inset-y-0 rounded-full"
                  :class="frequency >= from && frequency <= to ? 'bg-primary' : 'bg-base-content/30'"
                  :style="{ left: `${share(from)}%`, width: `${share(to) - share(from)}%` }"
                />
                <span class="absolute -inset-y-1 w-0.5 bg-base-content" :style="{ left: `${share(frequency)}%` }" />
              </span>
            </li>
          </ul>
        </section>
      </div>
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="state.power"
          :label="t('sound.frequency')"
          :value-text="hertz"
          :min="Math.log10(LOWEST)"
          :max="Math.log10(HIGHEST)"
          :step="0.005"
        />
        <SlRange v-model="state.loudness" :label="t('sound.swing')" :value-text="`${n(state.loudness)} %`" :min="10" :max="100" :step="5" />
        <div class="flex flex-wrap items-center gap-3">
          <SlButton
            variant="primary"
            size="sm"
            :disabled="!audible"
            @click="playing ? stop() : play({ frequencies: [frequency], partials: [1] })"
          >
            {{ t(playing ? 'sound.stop' : 'sound.play') }}
          </SlButton>
          <span class="text-sm">{{ t('sound.quiet') }}</span>
        </div>
        <SlChoice v-model="state.medium" :label="t('sound.medium.label')" :options="media" />
        <div>
          <p class="text-4xl font-extrabold tabular-nums">{{ length }}</p>
          <p>{{ t('sound.length', { speed: n(MEDIA[state.medium], { maximumFractionDigits: 0 }) }) }}</p>
        </div>
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t(`sound.range.${range}.name`) }}</h2>
          <LevelText class="text-lg" :text="`sound.range.${range}`" />
        </div>
      </div>
    </div>
    <section class="flex max-w-prose flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t('sound.loud.title') }}</h2>
      <LevelText text="sound.loud.text" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 tabular-nums">
        <template v-for="{ id, from, to } in LOUDNESS" :key="id">
          <dt>{{ t(`sound.loud.${id}`) }}</dt>
          <dd class="text-right font-bold">{{ from === to ? n(from) : `${n(from)}–${n(to)}` }} dB</dd>
        </template>
      </dl>
    </section>
  </div>
</template>
