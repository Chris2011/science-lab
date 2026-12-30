<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Half, METAL_IDS, METALS } from '@/battery/battery';
import { cellScene } from '@/battery/cellScene';
import batteryDe from '@/battery/de.json';
import batteryEn from '@/battery/en.json';
import { registerElementNames } from '@/elements/elementTexts';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlSelect } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkBattery, type Knob, makeBattery, measure, MOST_CELLS, type Pack, WEAKEST } from './battery';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: batteryEn, de: batteryDe });
registerElementNames();
const { t, n } = useI18n();
const task = makeBattery(level, seededRandom(seed));
const copy = ({ left, right, cells }: Pack): Pack => ({ left: { ...left }, right: { ...right }, cells });
const pack = reactive(copy(task.start));
const has = (knob: Knob) => task.free.includes(knob);

/** The wire is joined for checking only, or the lamp would give the answer away; on the first level it always is. */
const checked = shallowRef<string>();
const now = computed(() => JSON.stringify(pack));
const closed = computed(() => level === 1 || checked.value === now.value);
const reading = computed(() => measure(pack));
const setup = cellScene({
  get left() {
    return pack.left;
  },
  get right() {
    return pack.right;
  },
  get voltage() {
    return reading.value.voltage / pack.cells;
  },
  get minus() {
    return closed.value ? reading.value.minus : null;
  },
  get closed() {
    return closed.value;
  },
});
const volts = (value: number) => `${n(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} V`;
const metals = computed(() =>
  METAL_IDS.map((value) => ({ value, label: `${t(`element.name.${value}`)} (${volts(METALS[value].potential)})` })),
);
const describe = ({ metal }: Half) => metals.value.find(({ value }) => value === metal)!.label;
const strong = (value: number) => `${n(value, { maximumSignificantDigits: 2 })} mol/l`;
const SIDES = ['left', 'right'] as const;

defineExpose<TaskView>({
  check() {
    checked.value = now.value;
    return checkBattery(task, pack);
  },
  reveal() {
    Object.assign(pack, copy(task.solution));
    checked.value = now.value;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">
      {{ t(`exercises.battery.ask.${has('cells') ? 'pack' : 'cell'}`, { voltage: volts(task.goal) }) }}
    </h2>
    <p v-if="task.minus" class="text-lg">{{ t(`exercises.battery.minus.${task.minus}`) }}</p>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        :key="`${pack.left.metal}-${pack.right.metal}`"
        class="h-[40dvh] min-h-72 rounded-box bg-chemistry lg:h-[52dvh]"
        :setup="setup"
        :label="t('exercises.battery.scene')"
      />
      <div class="flex flex-col gap-5">
        <div v-for="side in SIDES" :key="side" class="flex flex-col gap-2">
          <h3 class="text-sm" aria-hidden="true">{{ t(`battery.${side}`) }}</h3>
          <SlSelect v-if="has(side)" v-model="pack[side].metal" class="self-start" :label="t(`battery.${side}`)" :options="metals" />
          <p v-else class="text-lg font-bold">{{ describe(pack[side]) }}</p>
          <SlRange
            v-if="side === 'right' && has('ions')"
            :model-value="Math.log10(pack.right.concentration)"
            :label="t('battery.ions.right')"
            :value-text="strong(pack.right.concentration)"
            :min="WEAKEST"
            :max="0"
            :step="0.5"
            @update:model-value="pack.right.concentration = 10 ** $event"
          />
          <p v-else class="text-sm">{{ t(`battery.ions.${side}`) }}: {{ strong(pack[side].concentration) }}</p>
        </div>
        <SlRange v-if="has('cells')" v-model="pack.cells" :label="t('exercises.battery.cells')" :min="1" :max="MOST_CELLS" />
        <p class="tabular-nums" aria-live="polite">
          <span class="text-sm">{{ t('exercises.battery.meter') }}</span>
          <span class="block text-4xl font-extrabold">{{ closed ? volts(reading.voltage) : '– V' }}</span>
        </p>
      </div>
    </div>
  </div>
</template>
