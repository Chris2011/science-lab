<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { COLOUR_PAIRS, gametesOf, type PeaId, peaOf, PEAS, SHAPE_PAIRS, sharesOf, squareOf, written } from './cross';
import PeaIcon from './PeaIcon.vue';
import { peaScene } from './peaScene';
import PunnettSquare from './PunnettSquare.vue';

const { t, n } = useI18n();
type ColourId = keyof typeof COLOUR_PAIRS;
type ShapeId = keyof typeof SHAPE_PAIRS;
const PARENTS = ['first', 'second'] as const;
const parents = reactive<Record<(typeof PARENTS)[number], { colour: ColourId; shape: ShapeId }>>({
  first: { colour: 'Yy', shape: 'Rr' },
  second: { colour: 'Yy', shape: 'Rr' },
});
const genotypes = computed(() => PARENTS.map((id) => [COLOUR_PAIRS[parents[id].colour], SHAPE_PAIRS[parents[id].shape]] as const));
const square = computed(() => squareOf(genotypes.value[0]!, genotypes.value[1]!));
const kinds = computed(() => genotypes.value.map((genotype) => gametesOf(genotype).map((kind) => kind.join(''))));
const colours = computed(() => (Object.keys(COLOUR_PAIRS) as ColourId[]).map((value) => ({ value, label: t(`heredity.colour.${value}`) })));
const shapes = computed(() => (Object.keys(SHAPE_PAIRS) as ShapeId[]).map((value) => ({ value, label: t(`heredity.shape.${value}`) })));

const seeds = shallowRef<PeaId[]>([]);
function sow(count: number) {
  const children = square.value.flat().map(peaOf);
  seeds.value = [...seeds.value, ...Array.from({ length: count }, () => children[Math.floor(Math.random() * children.length)]!)];
}
watch(parents, () => (seeds.value = []));
const setup = peaScene(() => seeds.value);
const results = computed(() =>
  sharesOf(square.value, PEAS, peaOf).map(({ look, share }) => ({
    look,
    share,
    expected: share * seeds.value.length,
    counted: seeds.value.filter((seed) => seed === look).length,
  })),
);
const situation = computed(() => {
  const looks = results.value.filter(({ share }) => share > 0).length;
  if (looks === 1) {
    return 'uniform';
  }
  return looks === 4 && results.value[0]!.share === 9 / 16 ? 'both' : 'mixed';
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[38dvh] min-h-64 rounded-box bg-biology lg:h-[50dvh]"
        :setup="setup"
        :label="t('heredity.tray', { count: n(seeds.length) })"
      />
      <div class="flex flex-wrap gap-2">
        <SlButton variant="primary" size="sm" @click="sow(10)">{{ t('heredity.sow', { count: 10 }) }}</SlButton>
        <SlButton size="sm" @click="sow(1000)">{{ t('heredity.sow', { count: n(1000) }) }}</SlButton>
        <SlButton size="sm" variant="ghost" @click="seeds = []">{{ t('heredity.empty') }}</SlButton>
      </div>
      <table class="w-full text-left tabular-nums">
        <thead>
          <tr class="border-b border-base-300 align-bottom">
            <th class="py-1.5">{{ t('heredity.seed') }}</th>
            <th class="text-right">{{ t('heredity.chance') }}</th>
            <th class="text-right">{{ t('heredity.expected') }}</th>
            <th class="text-right">{{ t('heredity.counted') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ look, share, expected, counted } in results" :key="look" class="border-b border-base-300">
            <th class="flex items-center gap-2 py-1.5 font-normal"><PeaIcon :pea="look" />{{ t(`heredity.pea.${look}`) }}</th>
            <td class="text-right">{{ n(share * 100, { maximumFractionDigits: 1 }) }} %</td>
            <td class="text-right">{{ n(expected, { maximumFractionDigits: 0 }) }}</td>
            <td class="text-right font-bold">{{ n(counted) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="flex flex-col gap-5">
      <div v-for="id in PARENTS" :key="id" class="flex flex-col gap-2" role="group" :aria-label="t(`heredity.${id}`)">
        <h2 class="font-bold" aria-hidden="true">{{ t(`heredity.${id}`) }}</h2>
        <div class="flex flex-wrap items-center gap-2">
          <PeaIcon :pea="peaOf([COLOUR_PAIRS[parents[id].colour], SHAPE_PAIRS[parents[id].shape]])" />
          <SlSelect v-model="parents[id].colour" size="sm" :label="t('heredity.colour.label')" :options="colours" />
          <SlSelect v-model="parents[id].shape" size="sm" :label="t('heredity.shape.label')" :options="shapes" />
        </div>
      </div>
      <PunnettSquare
        v-slot="{ row, column }"
        :rows="kinds[0]!"
        :columns="kinds[1]!"
        :label="t('heredity.passed')"
        :first="t('heredity.first')"
        :second="t('heredity.second')"
      >
        <span class="flex flex-col items-center gap-0.5 text-xs">
          <PeaIcon :pea="peaOf(square[row]![column]!)" :label="t(`heredity.pea.${peaOf(square[row]![column]!)}`)" />
          {{ square[row]![column]!.map(written).join(' ') }}
        </span>
      </PunnettSquare>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`heredity.result.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`heredity.result.${situation}`" />
      </div>
    </div>
  </div>
</template>
