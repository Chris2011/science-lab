<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { beamScene } from './beamScene';
import { type CoatId, COATS, MOST_YEARS, type PlaceId, PLACES, situationOf, wearOf, ZINC, zincLasts } from './rusting';

const { t, n } = useI18n();
const state = reactive<{ place: PlaceId; coat: CoatId; years: number }>({ place: 'city', coat: 'none', years: 0 });
const places = computed(() => (Object.keys(PLACES) as PlaceId[]).map((value) => ({ value, label: t(`metals.place.${value}`) })));
const coats = computed(() => COATS.map((value) => ({ value, label: t(`metals.coat.${value}`) })));
const wear = computed(() => wearOf(state.place, state.coat, state.years));
const setup = beamScene(() => ({ wear: wear.value, hasZinc: state.coat === 'zinc' }));
const situation = computed(() => situationOf(state.place, state.coat, state.years));
const micro = (value: number) => `${n(Math.round(value))} µm`;
const facts = computed(() => [
  { id: 'eaten', value: micro(wear.value.steel) },
  ...(state.coat === 'zinc'
    ? [
        { id: 'zincLeft', value: micro(wear.value.zinc) },
        { id: 'zincLasts', value: t('metals.years', { count: n(Math.round(zincLasts(state.place))) }) },
      ]
    : []),
]);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[38dvh] min-h-60 rounded-box bg-chemistry lg:h-[50dvh]" :setup="setup" :label="t('metals.beamScene')" />
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.place" class="self-start" :label="t('metals.place.label')" :options="places" />
      <SlChoice v-model="state.coat" :label="t('metals.coat.label')" :options="coats" />
      <SlRange
        v-model="state.years"
        :label="t('metals.yearsLabel')"
        :value-text="t('metals.years', { count: n(state.years) })"
        :max="MOST_YEARS"
      />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
        <template v-for="{ id, value } in facts" :key="id">
          <dt>{{ t(`metals.${id}`) }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
        </template>
        <dt>{{ t('metals.zincAtStart') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ micro(ZINC) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`metals.rust.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`metals.rust.${situation}`" />
      </div>
      <LevelText text="metals.rust.about" />
    </div>
  </div>
</template>
