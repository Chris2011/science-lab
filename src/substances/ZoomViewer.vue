<script setup lang="ts">
import { computed, reactive, toRef, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { elementOf, neutronsOf } from '@/elements/elements';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { matterOf } from './particles';
import { clampDepth, STAGES, stageTextKey } from './stages';
import { elementsOf, type Substance, temperatureRange, unitOf } from './substances';
import { useZoomGestures } from './useZoomGestures';
import ZoomRuler from './ZoomRuler.vue';
import { zoomScene, type ZoomState } from './zoomScene';

/** Zoom into one substance: the scene, the ruler with the stages and the text of the current stage. Give it `key` = the id. */
const { substance } = defineProps<{ substance: Substance }>();
const { t } = useI18n();

const state = reactive<ZoomState>({ depth: 0, celsius: 20, atom: 0, touching: false });
const setup = zoomScene(substance, state, (atom) => {
  state.atom = atom ?? state.atom;
  state.depth = clampDepth(Math.round(state.depth) + 1);
});
const area = useTemplateRef('area');
useZoomGestures(area, toRef(state, 'depth'));

const stage = computed(() => STAGES[Math.round(state.depth)]!);
const range = temperatureRange(substance);
const symbols = elementsOf(substance);
const symbol = computed(() => unitOf(substance)[state.atom]![0]);
const element = computed(() => elementOf(symbol.value));
const textValues = computed(() => ({
  name: t(`substance.${substance.id}.name`),
  element: t(`element.name.${symbol.value}`),
  protons: element.value.number,
  neutrons: neutronsOf(element.value),
}));

function openAtom(wanted: string) {
  state.atom = unitOf(substance).findIndex(([one]) => one === wanted);
  state.depth = STAGES.indexOf('atom');
}
</script>

<template>
  <section data-theme="science-lab-dark" class="overflow-hidden rounded-box bg-chemistry text-neutral-content">
    <div class="relative grid lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div class="order-2 p-4 lg:absolute lg:top-1/2 lg:left-0 lg:z-1 lg:-translate-y-1/2 lg:p-2">
        <ZoomRuler v-model="state.depth" :substance="substance" />
      </div>
      <div ref="area" class="relative">
        <SceneView
          class="h-[52dvh] min-h-72 lg:h-[70dvh]"
          :setup="setup"
          :label="t('substances.scene', { name: textValues.name, stage: t(`${stageTextKey(stage, substance)}.name`) })"
        />
        <p v-if="state.depth < 0.5" class="pointer-events-none absolute inset-x-0 bottom-4 px-14 text-center text-sm">
          {{ t('substances.hint') }}
        </p>
      </div>
      <!-- the height is reserved for the longest text, so the picture does not jump between stages -->
      <div class="order-3 flex min-h-88 flex-col gap-4 bg-neutral/25 p-5 lg:min-h-0">
        <h2 class="text-2xl font-bold">{{ t(`${stageTextKey(stage, substance)}.name`) }}</h2>
        <LevelText :text="stage === 'thing' ? `substance.${substance.id}` : stageTextKey(stage, substance)" :values="textValues" />
        <div v-if="stage === 'particles'" class="flex flex-col gap-2">
          <SlRange
            v-model="state.celsius"
            :label="t('substances.temperature')"
            :value-text="`${state.celsius} °C`"
            :min="range.min"
            :max="range.max"
          />
          <p class="font-semibold" role="status">{{ t(`substances.matter.${matterOf(substance, state.celsius)}`) }}</p>
          <p v-if="substance.decomposes" class="text-sm">{{ t('substances.decomposes', { celsius: substance.decomposes }) }}</p>
        </div>
        <template v-if="stage === 'unit'">
          <SlToggle v-model="state.touching" :label="t('substances.touching')" />
          <p class="text-sm">{{ t('substances.openAtom') }}</p>
        </template>
        <div v-if="stage === 'unit' || stage === 'atom' || stage === 'nucleus'" class="flex flex-wrap gap-2">
          <SlButton
            v-for="one in symbols"
            :key="one"
            size="sm"
            :aria-pressed="stage !== 'unit' && one === symbol"
            :variant="stage !== 'unit' && one === symbol ? 'primary' : 'default'"
            @click="openAtom(one)"
          >
            {{ t(`element.name.${one}`) }}
          </SlButton>
        </div>
        <SlButton v-if="stage === 'atom'" variant="bare" class="self-start underline" :to="`/chemistry/elements/${symbol}`">
          {{ t('substances.inTable', { element: textValues.element }) }}
        </SlButton>
        <SlButton v-if="stage !== 'proton'" class="mt-auto self-start" @click="state.depth = clampDepth(Math.round(state.depth) + 1)">
          {{ t('substances.deeper') }}
        </SlButton>
        <SlButton v-else class="mt-auto self-start" @click="state.depth = 0">{{ t('substances.restart') }}</SlButton>
      </div>
    </div>
  </section>
</template>
