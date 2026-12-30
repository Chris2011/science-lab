<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { FLOWS, LEVELS, PYRAMIDS, type PyramidId, sidesOf, valuesOf } from './pyramid';
import { LEVEL_COLORS, pyramidScene } from './pyramidScene';

const { t, n } = useI18n();
const pyramid = ref<PyramidId>('energy');
const pyramids = computed(() => PYRAMIDS.map((value) => ({ value, label: t(`ecosystems.pyramid.${value}.name`) })));
const share = ref(10);
const values = computed(() => valuesOf(pyramid.value, share.value));
const setup = pyramidScene(() => ({ sides: sidesOf(values.value), heat: pyramid.value === 'energy' }));
/** From the top down, as in the picture. */
const rows = computed(() =>
  values.value
    .map((value, i) => ({
      id: LEVELS[i]!,
      value: n(value, { maximumSignificantDigits: value < 100 ? 2 : 5 }),
      name: t(`ecosystems.${pyramid.value === 'sea' ? 'seaLevel' : 'level'}.${LEVELS[i]!}`),
    }))
    .toReversed(),
);
const WAYS = ['heat', 'dead', 'eaten'] as const;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SlChoice v-model="pyramid" :label="t('ecosystems.choosePyramid')" :options="pyramids" />
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-biology lg:h-[56dvh]" :setup="setup" :label="t('ecosystems.pyramidScene')" />
      <p class="text-sm">{{ t('ecosystems.area') }}</p>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange
        v-if="pyramid === 'rule'"
        v-model="share"
        :label="t('ecosystems.share')"
        :value-text="n(share / 100, { style: 'percent' })"
        :min="5"
        :max="20"
      />
      <div>
        <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg">
          <template v-for="{ id, name, value } in rows" :key="id">
            <dt class="flex items-center gap-2">
              <span class="size-3 shrink-0 rounded-full" :style="{ background: LEVEL_COLORS[id] }" aria-hidden="true" />{{ name }}
            </dt>
            <dd class="text-right font-extrabold tabular-nums">{{ value }}</dd>
          </template>
        </dl>
        <p class="mt-1 text-right text-sm">{{ t(`ecosystems.pyramid.${pyramid}.unit`) }}</p>
      </div>
      <table v-if="pyramid === 'energy'" class="w-full text-sm tabular-nums">
        <caption class="pb-2 text-left font-semibold">
          {{
            t('ecosystems.whereTo')
          }}
        </caption>
        <thead>
          <tr>
            <td />
            <th v-for="way in WAYS" :key="way" scope="col" class="pl-2 text-right font-normal">{{ t(`ecosystems.way.${way}`) }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ id, name } in rows" :key="id">
            <th scope="row" class="text-left font-normal">{{ name }}</th>
            <td v-for="way in WAYS" :key="way" class="pl-2 text-right">{{ n(FLOWS[id][way]) }}</td>
          </tr>
        </tbody>
      </table>
      <LevelText class="text-lg" :text="`ecosystems.pyramid.${pyramid}`" />
    </div>
  </div>
</template>
