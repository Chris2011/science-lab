<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { elementOf, neutronsOf } from '@/elements/elements';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlButton, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { matterOf } from './particles';
import { STAGE_SIZE, STAGES, stageTextKey } from './stages';
import { elementsOf, type Substance, temperatureRange, unitOf } from './substances';
import { zoomScene, type ZoomState } from './zoomScene';

/** Zoom into one substance: the scene, the ruler with the stages and the text of the current stage. Give it `key` = the id. */
const { substance } = defineProps<{ substance: Substance }>();
const { t } = useI18n();

const state = reactive<ZoomState>({ depth: 0, celsius: 20, atom: 0, touching: false });
const setup = zoomScene(substance, state, (atom) => {
  state.atom = atom ?? state.atom;
  state.depth = clampDepth(Math.round(state.depth) + 1, STAGES.length);
});

const stage = computed(() => STAGES[Math.round(state.depth)]!);
const steps = computed(() => STAGES.map((id) => ({ name: t(`${stageTextKey(id, substance)}.name`), power: STAGE_SIZE[id] })));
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
  <ZoomView
    v-model:depth="state.depth"
    class="bg-chemistry"
    :steps="steps"
    :setup="setup"
    :label="t('substances.scene', { name: textValues.name, stage: steps[STAGES.indexOf(stage)]!.name })"
  >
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
  </ZoomView>
</template>
