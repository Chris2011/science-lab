<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { atomsScene } from './atomsScene';
import { alkane, BOILING, LONGEST, MELTING, stateAt, useOf } from './chains';
import PointsCurve from './PointsCurve.vue';

const { t, n } = useI18n();
const state = reactive({ count: 4, celsius: 20 });
const atoms = computed(() => alkane(state.count));
const setup = atomsScene(() => atoms.value);
const low = (value: number) => [...String(value)].map((digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]).join('');
const formula = computed(() => `C${state.count > 1 ? low(state.count) : ''}H${low(state.count * 2 + 2)}`);
const use = computed(() => useOf(state.count));
const celsius = (value: number) => `${n(value)} °C`;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[36dvh] min-h-64 rounded-box bg-chemistry lg:h-[46dvh]"
        :setup="setup"
        :label="
          t('carbon.chain', {
            count: n(state.count),
            hydrogen: n(state.count * 2 + 2),
          })
        "
      />
      <PointsCurve :count="state.count" :celsius="state.celsius" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.count" :label="t('carbon.count')" :value-text="n(state.count)" :min="1" :max="LONGEST" />
      <SlRange
        v-model="state.celsius"
        :label="t('carbon.temperature')"
        :value-text="celsius(state.celsius)"
        :min="-200"
        :max="350"
        :step="5"
      />
      <div>
        <p class="text-4xl font-extrabold">{{ formula }}</p>
        <p class="text-lg">
          {{
            t('carbon.now', {
              name: t(`carbon.alkane.n${state.count}`),
              state: t(`carbon.state.${stateAt(state.count, state.celsius)}`),
            })
          }}
        </p>
      </div>
      <p>
        {{
          t('carbon.change', {
            melting: celsius(MELTING[state.count - 1]!),
            boiling: celsius(BOILING[state.count - 1]!),
          })
        }}
      </p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`carbon.use.${use}.name`) }}</h2>
        <LevelText class="text-lg" :text="`carbon.use.${use}`" />
      </div>
    </div>
  </div>
</template>
