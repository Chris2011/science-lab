<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { DISH_COLORS, dishScene } from './dishScene';
import { type Dish, DOUBLES, grow, MUTATES, newDish, situationOf, SPAN } from './growth';
import GrowthCurve from './GrowthCurve.vue';

const { t, n } = useI18n();
/** Minutes of the dish for each second on the screen. */
const PACE = 120;
const drug = ref(0);
const dish = shallowRef<Dish>(newDish(0));
const history = shallowRef<{ time: number; alive: number; tough: number }[]>([{ time: 0, alive: dish.value.alive, tough: 0 }]);

const timer = setInterval(() => {
  if (dish.value.time >= SPAN.max) {
    return;
  }
  const next = grow(dish.value, PACE / 4);
  dish.value = next;
  history.value = [...history.value, { time: next.time, alive: next.alive, tough: next.tough }];
}, 250);
onBeforeUnmount(() => clearInterval(timer));
watch(drug, (value) => {
  dish.value = { ...dish.value, drug: value / 100 };
});
function again() {
  dish.value = newDish(drug.value / 100);
  history.value = [{ time: 0, alive: dish.value.alive, tough: 0 }];
}

const setup = dishScene(() => dish.value);
const situation = computed(() => situationOf(dish.value));
const count = (value: number) => n(Math.round(value), { notation: 'scientific', maximumFractionDigits: 1 });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[34dvh] min-h-56 rounded-box bg-biology lg:h-[42dvh]" :setup="setup" :label="t('microbes.dishScene')" />
      <GrowthCurve :history="history" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange
        v-model="drug"
        :label="t('microbes.drug')"
        :value-text="t('microbes.drugValue', { times: n(drug / 100, { maximumFractionDigits: 1 }) })"
        :max="300"
        :step="10"
      />
      <SlButton size="sm" class="self-start" @click="again">{{ t('microbes.again') }}</SlButton>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: DISH_COLORS.usual }" aria-hidden="true" />{{ t('microbes.alive') }}
        </dt>
        <dd class="text-right font-extrabold tabular-nums">{{ count(dish.alive) }}</dd>
        <dt class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: DISH_COLORS.tough }" aria-hidden="true" />{{ t('microbes.tough') }}
        </dt>
        <dd class="text-right font-extrabold tabular-nums">{{ count(dish.tough) }}</dd>
        <dt>{{ t('microbes.passed') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">
          {{ t('microbes.hours', { count: n(dish.time / 60, { maximumFractionDigits: 1 }) }) }}
        </dd>
        <dt>{{ t('microbes.doubles') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ t('microbes.minutes', { count: n(DOUBLES) }) }}</dd>
      </dl>
      <p class="text-sm">{{ t('microbes.mutates', { one: count(1 / MUTATES) }) }}</p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`microbes.dish.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`microbes.dish.${situation}`" />
      </div>
      <LevelText text="microbes.dish.about" />
    </div>
  </div>
</template>
