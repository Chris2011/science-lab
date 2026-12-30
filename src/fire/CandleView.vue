<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { AIR, burningAt, HEAT, situationOf, ZONES, type ZoneId } from './candle';
import FlamePicture from './FlamePicture.vue';
import { flameScene, ZONE_COLORS } from './flameScene';

const { t, n } = useI18n();
const air = ref(100);
const picked = ref<ZoneId>('luminous');
const burning = computed(() => burningAt(air.value));
const setup = flameScene(() => burning.value);
const situation = computed(() => situationOf(air.value));
const share = (value: number) => n(value, { style: 'percent' });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[36dvh] min-h-56 rounded-box bg-chemistry lg:h-[44dvh]" :setup="setup" :label="t('fire.flameScene')" />
      <FlamePicture :picked="picked" :label="t('fire.zonePicture')" @pick="picked = $event" />
      <div class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <SlButton
          v-for="zone in ZONES"
          :key="zone"
          variant="bare"
          class="flex items-center gap-2"
          :class="zone === picked && 'font-bold'"
          @click="picked = zone"
        >
          <span class="size-3 rounded-full" :style="{ background: ZONE_COLORS[zone] }" aria-hidden="true" />
          {{ t(`fire.zone.${zone}.name`) }}
        </SlButton>
      </div>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="air" :label="t('fire.air')" :value-text="share(air / 100)" :min="AIR.min" :max="AIR.max" :step="5" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('fire.hottest') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(burning.hottest) }} °C</dd>
        <dt>{{ t('fire.burnt') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ share(burning.burnt) }}</dd>
        <dt>{{ t('fire.soot') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ share(burning.soot) }}</dd>
        <dt>{{ t('fire.zoneHeat') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(HEAT[picked]) }} °C</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`fire.candle.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`fire.candle.${situation}`" />
      </div>
      <LevelText :text="`fire.zone.${picked}`" />
    </div>
  </div>
</template>
