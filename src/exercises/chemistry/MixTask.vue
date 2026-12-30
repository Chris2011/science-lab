<script setup lang="ts">
import { computed, reactive, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import acidsDe from '@/acids/de.json';
import acidsEn from '@/acids/en.json';
import type { IndicatorId } from '@/acids/acids';
import { beakerScene } from '@/acids/beakerScene';
import IndicatorChoice from '@/acids/IndicatorChoice.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { type Added, checkMix, makeMix, NOTHING, phIn } from './mix';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: acidsEn, de: acidsDe });
const { t, n } = useI18n();
const task = makeMix(level, seededRandom(seed));
const { liquid } = task;
const added = reactive<Added>({ ...NOTHING });
const measured = shallowRef<Added>(NOTHING);
/** On the first level the meter stays in the beaker, later it shows what was there at the last check. */
const ph = computed(() => phIn(task, level === 1 ? added : measured.value));
const phText = (value: number) => n(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const indicator = shallowRef<IndicatorId>('litmus');
const setup = beakerScene({
  get ph() {
    return ph.value;
  },
  get indicator() {
    return indicator.value;
  },
  get level() {
    return 0.15 + (0.73 * (liquid.ml + added.water + added.other)) / (50 + task.most);
  },
});
const nameOf = (what: 'acid' | 'base') => t(what === 'base' ? 'exercises.mix.base' : `acids.mix.${liquid.acid}`);
const other = liquid.first === 'acid' ? 'base' : 'acid';
const strong = (value: number) => `${n(value)} mol/l`;

defineExpose<TaskView>({
  check() {
    measured.value = { ...added };
    return checkMix(task, added);
  },
  reveal: () => {
    Object.assign(added, task.solution);
    measured.value = task.solution;
  },
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-bold">{{ t(`exercises.mix.ask.${level}`, { ph: phText(task.goal) }) }}</h2>
    <div class="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <div class="flex flex-col gap-4">
        <SceneView
          class="h-[34dvh] min-h-64 rounded-box bg-chemistry lg:h-[44dvh]"
          :setup="setup"
          :label="t('exercises.mix.scene', { ph: phText(ph) })"
        />
        <IndicatorChoice v-model="indicator" />
      </div>
      <div class="flex flex-col gap-5">
        <dl class="flex flex-col gap-2">
          <div>
            <dt class="text-sm">{{ t('exercises.mix.inside') }}</dt>
            <dd class="text-lg font-bold">{{ liquid.ml }} ml {{ nameOf(liquid.first) }}, {{ strong(liquid.strength) }}</dd>
          </div>
          <div>
            <dt class="text-sm">{{ t('exercises.mix.pour') }}</dt>
            <dd class="text-lg font-bold">
              {{ task.free === 'water' ? t('exercises.mix.water') : `${nameOf(other)}, ${strong(task.otherStrength)}` }}
            </dd>
          </div>
        </dl>
        <SlRange
          v-model="added[task.free]"
          :label="t('exercises.mix.added')"
          :value-text="`${n(added[task.free])} ml`"
          :max="task.most"
          :step="task.step"
        />
        <p class="tabular-nums" aria-live="polite">
          <span class="text-sm">{{ t(level === 1 ? 'exercises.mix.now' : 'exercises.mix.last') }}</span>
          <span class="block text-4xl font-extrabold">pH {{ phText(ph) }}</span>
        </p>
      </div>
    </div>
  </div>
</template>
