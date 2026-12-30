<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { divisionScene, PARENT_COLORS } from './divisionScene';
import ParentLegend from './ParentLegend.vue';
import StageSteps from './StageSteps.vue';
import { cellOf, CHROMATIDS, drawMeiosis, endOf, MEIOSIS, meiosisAt } from './stages';

const { t, n } = useI18n();
const at = ref(0);
const stuck = ref(false);
const chance = shallowRef(drawMeiosis(Math.random, false));
const draw = computed(() => ({ ...chance.value, stuck: stuck.value }));
const stages = computed(() => MEIOSIS.map((stage) => meiosisAt(stage, draw.value)));
const ends = computed(() => CHROMATIDS.map((each) => endOf(each, draw.value)));
const setup = divisionScene(() => ({ stages: stages.value, at: at.value, ends: ends.value, swappedFrom: 1.2 }));
const names = computed(() => MEIOSIS.map((stage) => t(`division.meiosis.${stage}.name`)));
function again() {
  chance.value = drawMeiosis(Math.random, false);
  at.value = 0;
}
/** The four finished cells with their chromosomes. */
const results = computed(() =>
  [0, 1, 2, 3].map((cell) =>
    CHROMATIDS.flatMap((each, i) => (cellOf(each, draw.value) === cell ? [{ ...each, id: i, end: ends.value[i]! }] : [])),
  ),
);
const HEIGHTS = [44, 34, 24];
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-5">
      <SceneView class="h-[44dvh] min-h-64 rounded-box bg-biology lg:h-[56dvh]" :setup="setup" :label="t('division.meiosisScene')" />
      <section class="flex flex-col gap-2">
        <h2 class="text-xl font-bold">{{ t('division.results') }}</h2>
        <ul class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <li v-for="(cell, i) in results" :key="i" class="flex flex-col items-center gap-1 rounded-box border border-base-300 p-2">
            <span class="flex h-12 items-center gap-1.5" aria-hidden="true">
              <span
                v-for="{ id, pair, parent, end } in cell"
                :key="id"
                class="flex w-2 flex-col overflow-hidden rounded-full"
                :style="{ height: `${HEIGHTS[pair]}px` }"
              >
                <span class="grow-3" :style="{ background: PARENT_COLORS[parent] }" /><span
                  class="grow"
                  :style="{ background: PARENT_COLORS[end] }"
                />
              </span>
            </span>
            <span class="text-center text-sm">{{ t('division.chromosomes', { count: cell.length }) }}</span>
          </li>
        </ul>
      </section>
    </div>
    <div class="flex flex-col gap-5">
      <StageSteps v-model="at" :names="names" />
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ names[at] }}</h2>
        <LevelText class="text-lg" :text="`division.meiosis.${MEIOSIS[at]}`" />
      </div>
      <ParentLegend />
      <div class="flex flex-wrap items-center gap-4">
        <SlButton size="sm" @click="again">{{ t('division.again') }}</SlButton>
        <SlToggle v-model="stuck" :label="t('division.stuck')" />
      </div>
      <LevelText v-if="stuck" text="division.mistake" />
      <LevelText v-else text="division.mixing" :values="{ all: n(2 ** 23) }" />
    </div>
  </div>
</template>
