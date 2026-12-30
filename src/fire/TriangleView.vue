<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlRange, SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { burns, fierceness, type FuelId, FUELS, type Mix, missingIn, NEEDS_OXYGEN, SIDES, situationOf, SPARK } from './mixture';

const { t, n } = useI18n();
const state = reactive<{ fuel: FuelId; share: number; spark: number; blanket: boolean }>({
  fuel: 'methane',
  share: 30,
  spark: 800,
  blanket: false,
});
const fuels = computed(() => (Object.keys(FUELS) as FuelId[]).map((value) => ({ value, label: t(`fire.fuel.${value}`) })));
const limits = computed(() => FUELS[state.fuel]);
/** The slider runs from nothing to twice the upper limit, so both ends can be reached. */
const share = computed(() => (state.share / 100) * limits.value.high * 2);
const mix = computed<Mix>(() => ({
  fuel: state.fuel,
  share: share.value,
  spark: state.spark,
  oxygen: state.blanket ? 0.3 : 1,
}));
const missing = computed(() => missingIn(mix.value));
const situation = computed(() => situationOf(mix.value));
const percent = (value: number) => `${n(value, { maximumFractionDigits: 1 })} %`;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <svg
        viewBox="0 0 150 104"
        role="img"
        class="w-full rounded-box bg-neutral text-neutral-content"
        data-theme="science-lab-dark"
        :aria-label="t('fire.trianglePicture')"
      >
        <path
          d="M75,12 L136,94 H14 Z"
          fill="none"
          :class="burns(mix) ? 'stroke-warning' : 'stroke-base-content'"
          stroke-width="3"
          :opacity="burns(mix) ? 1 : 0.4"
        />
        <g v-for="(side, i) in SIDES" :key="side">
          <text
            :x="[75, 136, 14][i]"
            :y="[7, 101, 101][i]"
            font-size="7"
            font-weight="700"
            :text-anchor="i === 0 ? 'middle' : i === 1 ? 'end' : 'start'"
            :fill="missing === side ? '#ff6b5e' : 'currentColor'"
          >
            {{ t(`fire.side.${side}`) }}
          </text>
        </g>
        <text v-if="burns(mix)" x="75" y="68" font-size="8" font-weight="700" text-anchor="middle" class="fill-warning">
          {{ t('fire.itBurns') }}
        </text>
        <text v-else x="75" y="68" font-size="6" text-anchor="middle" fill="currentColor">{{ t(`fire.missing.${missing}`) }}</text>
      </svg>
      <div class="h-4 w-full overflow-hidden rounded-full bg-base-200">
        <div class="h-full bg-warning transition-[width]" :style="{ width: `${fierceness(mix) * 100}%` }" />
      </div>
      <p class="text-sm">{{ t('fire.fierceness', { share: n(fierceness(mix), { style: 'percent' }) }) }}</p>
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.fuel" class="self-start" :label="t('fire.fuel.label')" :options="fuels" />
      <SlRange v-model="state.share" :label="t('fire.share')" :value-text="percent(share)" :max="100" />
      <SlRange
        v-model="state.spark"
        :label="t('fire.spark')"
        :value-text="`${n(state.spark)} °C`"
        :min="SPARK.min"
        :max="SPARK.max"
        :step="10"
      />
      <SlToggle v-model="state.blanket" :label="t('fire.blanket')" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <dt>{{ t('fire.window') }}</dt>
        <dd class="text-right font-bold tabular-nums">{{ percent(limits.low) }} – {{ percent(limits.high) }}</dd>
        <dt>{{ t('fire.best') }}</dt>
        <dd class="text-right font-bold tabular-nums">{{ percent(limits.best) }}</dd>
        <dt>{{ t('fire.ignites') }}</dt>
        <dd class="text-right font-bold tabular-nums">{{ n(limits.ignites) }} °C</dd>
        <dt>{{ t('fire.oxygenLeft') }}</dt>
        <dd class="text-right font-bold tabular-nums">{{ n(mix.oxygen, { style: 'percent' }) }}</dd>
      </dl>
      <p class="text-sm">{{ t('fire.needsOxygen', { share: n(NEEDS_OXYGEN, { style: 'percent' }) }) }}</p>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`fire.mix.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`fire.mix.${situation}`" />
      </div>
      <LevelText text="fire.mix.about" />
    </div>
  </div>
</template>
