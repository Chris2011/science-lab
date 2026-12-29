<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import {
  BLOOD_GROUPS,
  BLOOD_PAIRS,
  bloodOf,
  CHILDREN,
  FATHERS,
  gametesOf,
  type Genotype,
  MOTHERS,
  type Pair,
  sharesOf,
  squareOf,
  visionOf,
  written,
} from './cross';
import PunnettSquare from './PunnettSquare.vue';

const { t, n } = useI18n();
type BloodId = keyof typeof BLOOD_PAIRS;
const TRAITS = ['blood', 'vision'] as const;
const trait = ref<(typeof TRAITS)[number]>('blood');
const traits = computed(() => TRAITS.map((value) => ({ value, label: t(`heredity.trait.${value}`) })));
const blood = reactive<{ mother: BloodId; father: BloodId }>({ mother: 'AO', father: 'BO' });
const vision = reactive<{ mother: keyof typeof MOTHERS; father: keyof typeof FATHERS }>({ mother: 'Xx', father: 'XY' });

const bloods = computed(() =>
  (Object.keys(BLOOD_PAIRS) as BloodId[]).map((value) => ({
    value,
    label: t('heredity.blood.option', { group: bloodOf(BLOOD_PAIRS[value]), genes: value }),
  })),
);
const mothers = computed(() =>
  (Object.keys(MOTHERS) as (keyof typeof MOTHERS)[]).map((value) => ({ value, label: t(`heredity.mothers.${value}`) })),
);
const fathers = computed(() =>
  (Object.keys(FATHERS) as (keyof typeof FATHERS)[]).map((value) => ({ value, label: t(`heredity.fathers.${value}`) })),
);

const pairs = computed<[Pair, Pair]>(() =>
  trait.value === 'blood' ? [BLOOD_PAIRS[blood.mother], BLOOD_PAIRS[blood.father]] : [MOTHERS[vision.mother], FATHERS[vision.father]],
);
const square = computed(() => squareOf([pairs.value[0]], [pairs.value[1]]));
const kinds = computed(() => pairs.value.map((pair) => gametesOf([pair]).map(([copy]) => copy!)));
const nameOf = ([pair]: Genotype) =>
  trait.value === 'blood' ? t('heredity.blood.group', { group: bloodOf(pair!) }) : t(`heredity.child.${visionOf(pair!)}`);
const shares = computed(() => {
  const all =
    trait.value === 'blood'
      ? sharesOf(square.value, BLOOD_GROUPS, ([pair]) => bloodOf(pair!)).map(({ look, share }) => ({
          name: t('heredity.blood.group', { group: look }),
          share,
        }))
      : sharesOf(square.value, CHILDREN, ([pair]) => visionOf(pair!)).map(({ look, share }) => ({
          name: t(`heredity.child.${look}`),
          share,
        }));
  return all.filter(({ share }) => share > 0);
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <SlChoice v-model="trait" :label="t('heredity.trait.label')" :options="traits" />
    <div class="grid items-start gap-8 lg:grid-cols-2">
      <div class="flex flex-col gap-5">
        <div v-for="parent in ['mother', 'father'] as const" :key="parent" class="flex flex-wrap items-center gap-3">
          <span class="w-16 font-bold" aria-hidden="true">{{ t(`heredity.${parent}`) }}</span>
          <SlSelect v-if="trait === 'blood'" v-model="blood[parent]" :label="t(`heredity.${parent}`)" :options="bloods" />
          <SlSelect v-else-if="parent === 'mother'" v-model="vision.mother" :label="t('heredity.mother')" :options="mothers" />
          <SlSelect v-else v-model="vision.father" :label="t('heredity.father')" :options="fathers" />
        </div>
        <PunnettSquare
          v-slot="{ row, column }"
          :rows="kinds[0]!"
          :columns="kinds[1]!"
          :label="t('heredity.passed')"
          :first="t('heredity.mother')"
          :second="t('heredity.father')"
        >
          <span class="flex flex-col text-sm">
            <strong>{{ written(square[row]![column]![0]!) }}</strong>
            {{ nameOf(square[row]![column]!) }}
          </span>
        </PunnettSquare>
      </div>
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">{{ t('heredity.each') }}</h2>
          <dl class="flex flex-col gap-2 tabular-nums">
            <div v-for="{ name, share } in shares" :key="name" class="flex flex-col gap-1">
              <div class="flex justify-between gap-4">
                <dt>{{ name }}</dt>
                <dd class="font-bold">{{ n(share * 100) }} %</dd>
              </div>
              <div class="h-2 rounded-full bg-base-300" aria-hidden="true">
                <div class="h-full rounded-full bg-primary" :style="{ width: `${share * 100}%` }" />
              </div>
            </div>
          </dl>
        </div>
        <LevelText class="text-lg" :text="`heredity.about.${trait}`" />
      </div>
    </div>
  </div>
</template>
