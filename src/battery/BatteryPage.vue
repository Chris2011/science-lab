<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerElementNames } from '@/elements/elementTexts';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { cellOf, EVERYDAY, type Half, halfReaction, METAL_IDS, METALS, type Side } from './battery';
import { cellScene } from './cellScene';
import de from './de.json';
import en from './en.json';

registerTexts({ en, de });
registerElementNames();
const { t, n } = useI18n();

const SIDES = ['left', 'right'] as const;
const halves = reactive<Record<Side, Half>>({ left: { metal: 'Zn', concentration: 1 }, right: { metal: 'Cu', concentration: 1 } });
const closed = ref(true);
const cell = computed(() => cellOf(halves.left, halves.right));
const setup = cellScene({
  get left() {
    return halves.left;
  },
  get right() {
    return halves.right;
  },
  get voltage() {
    return cell.value.voltage;
  },
  get minus() {
    return cell.value.minus;
  },
  get closed() {
    return closed.value;
  },
});

const volts = (value: number) => `${n(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} V`;
const metals = computed(() =>
  METAL_IDS.map((value) => ({ value, label: `${t(`element.name.${value}`)} (${volts(METALS[value].potential)})` })),
);
/** The slider counts powers of ten, so each step dilutes equally. */
const powerOf = (side: Side) => Math.log10(halves[side].concentration);
const setPower = (side: Side, power: number) => (halves[side].concentration = 10 ** power);

const situation = computed(() => {
  if (cell.value.minus === null) {
    return 'same';
  }
  if (halves.left.metal === halves.right.metal) {
    return 'dilution';
  }
  return closed.value ? 'running' : 'open';
});
const poles = computed(() => {
  const minus = cell.value.minus ?? 'left';
  const [giver, taker] = [halves[minus].metal, halves[minus === 'left' ? 'right' : 'left'].metal];
  return {
    names: { minus: t(`element.name.${giver}`), plus: t(`element.name.${taker}`) },
    reactions: { minus: halfReaction(giver, 'minus'), plus: halfReaction(taker, 'plus') },
  };
});
</script>

<template>
  <TopicPage topic="battery">
    <div class="flex flex-col gap-8">
      <section class="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <SceneView
          :key="`${halves.left.metal}-${halves.right.metal}`"
          class="h-[46dvh] min-h-72 rounded-box bg-chemistry lg:h-[62dvh]"
          :setup="setup"
          :label="t('battery.scene', { ...poles.names, voltage: volts(cell.voltage) })"
        />
        <div class="flex flex-col gap-5">
          <div v-for="side in SIDES" :key="side" class="flex flex-col gap-2">
            <SlSelect v-model="halves[side].metal" class="self-start" :label="t(`battery.${side}`)" :options="metals" />
            <SlRange
              :model-value="powerOf(side)"
              :label="t(`battery.ions.${side}`)"
              :value-text="`${n(halves[side].concentration, { maximumSignificantDigits: 2 })} mol/l`"
              :min="-3"
              :max="0"
              :step="0.5"
              @update:model-value="setPower(side, $event)"
            />
          </div>
          <SlToggle v-model="closed" :label="t('battery.closed')" />
          <p class="text-4xl font-extrabold tabular-nums">{{ volts(cell.voltage) }}</p>
          <dl v-if="cell.minus" class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <template v-for="pole in ['minus', 'plus'] as const" :key="pole">
              <dt>{{ t(`battery.pole.${pole}`) }}</dt>
              <dd class="font-semibold tabular-nums">{{ poles.reactions[pole] }}</dd>
            </template>
          </dl>
          <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
            <h2 class="text-2xl font-bold">{{ t(`battery.state.${situation}.name`) }}</h2>
            <LevelText class="text-lg" :text="`battery.state.${situation}`" :values="poles.names" />
          </div>
        </div>
      </section>
      <section class="flex flex-col gap-3">
        <h2 class="text-2xl font-bold">{{ t('battery.everyday.title') }}</h2>
        <ul class="grid gap-x-8 gap-y-5 md:grid-cols-2">
          <li v-for="{ id, minus, plus, voltage } in EVERYDAY" :key="id" class="flex flex-col gap-1 border-t border-base-300 pt-3">
            <h3 class="flex justify-between gap-4 text-lg font-bold">
              <span>{{ t(`battery.everyday.${id}.name`) }}</span>
              <span class="tabular-nums">{{ n(voltage) }} V</span>
            </h3>
            <p class="text-sm">{{ t('battery.everyday.poles', { minus, plus }) }}</p>
            <p class="max-w-prose">{{ t(`battery.everyday.${id}.text`) }}</p>
          </li>
        </ul>
      </section>
    </div>
  </TopicPage>
</template>
