<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { carriersIn, DOPANTS, GAP, HEAT, intrinsicAt, type KindId, KINDS, oneIn, situationOf } from './crystal';
import { CRYSTAL_COLORS, crystalScene } from './crystalScene';

const { t, n } = useI18n();
const state = reactive<{ kind: KindId; power: number; celsius: number }>({ kind: 'n', power: 16, celsius: 27 });
const kinds = computed(() => KINDS.map((value) => ({ value, label: t(`chips.kind.${value}`) })));
/** The slider gives the power of ten, as doping runs over many orders. */
const doping = computed(() => (state.kind === 'pure' ? 0 : 10 ** state.power));
const carriers = computed(() => carriersIn(state.kind, doping.value, state.celsius));
const setup = crystalScene(() => ({ kind: state.kind, doping: doping.value, carriers: carriers.value, celsius: state.celsius }));
const situation = computed(() => situationOf(state.kind, doping.value, state.celsius));
const perCm = (value: number) => n(value, { notation: 'scientific', maximumFractionDigits: 1 });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[52dvh]" :setup="setup" :label="t('chips.crystalScene')" />
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.kind" :label="t('chips.kind.label')" :options="kinds" />
      <SlRange
        v-if="state.kind !== 'pure'"
        v-model="state.power"
        :label="t('chips.doping')"
        :value-text="`${perCm(doping)} / cm³`"
        :min="13"
        :max="19"
        :step="0.5"
      />
      <SlRange
        v-model="state.celsius"
        :label="t('chips.heat')"
        :value-text="`${n(state.celsius)} °C`"
        :min="HEAT.min"
        :max="HEAT.max"
        :step="5"
      />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('chips.added') }}</dt>
        <dd class="text-right font-extrabold">
          {{ DOPANTS[state.kind].symbol }}, {{ t('chips.outer', { count: n(DOPANTS[state.kind].outer) }) }}
        </dd>
        <dt class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: CRYSTAL_COLORS.electron }" aria-hidden="true" />{{ t('chips.electrons') }}
        </dt>
        <dd class="text-right font-extrabold tabular-nums">{{ perCm(carriers.electrons) }}</dd>
        <dt class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: CRYSTAL_COLORS.hole }" aria-hidden="true" />{{ t('chips.holes') }}
        </dt>
        <dd class="text-right font-extrabold tabular-nums">{{ perCm(carriers.holes) }}</dd>
        <dt>{{ t('chips.conducts') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ perCm(carriers.conducts) }} ×</dd>
        <dt>{{ t('chips.pure') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ perCm(intrinsicAt(state.celsius)) }}</dd>
      </dl>
      <p v-if="doping" class="text-sm">{{ t('chips.oneIn', { count: perCm(oneIn(doping)) }) }}</p>
      <p class="text-sm">{{ t('chips.gap', { volts: n(GAP, { maximumFractionDigits: 2 }) }) }}</p>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`chips.crystal.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`chips.crystal.${situation}`" />
      </div>
      <LevelText text="chips.crystal.about" />
    </div>
  </div>
</template>
