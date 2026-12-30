<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { colorOf, css } from '@/senses/colour';
import { SlRange, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { CRYSTAL_COLORS } from './crystalScene';
import { currentAt, lightOf, type MaterialId, MATERIALS, MOST_CURRENT, situationOf, VOLTS, zoneWidth } from './junction';

const { t, n } = useI18n();
const state = reactive<{ material: MaterialId; volts: number }>({ material: 'silicon', volts: 0 });
const materials = computed(() => (Object.keys(MATERIALS) as MaterialId[]).map((value) => ({ value, label: t(`chips.material.${value}`) })));
const current = computed(() => currentAt(state.material, state.volts));
const light = computed(() => lightOf(state.material));
const glow = computed(() => (light.value && current.value > 1 ? css(colorOf({ kind: 'single', length: light.value })) : null));
const situation = computed(() => situationOf(state.material, state.volts));
const width = computed(() => zoneWidth(state.material, state.volts));

const [LEFT, WIDTH, TOP, HEIGHT] = [14, 128, 8, 44];
const x = (volts: number) => LEFT + ((volts - VOLTS.min) / (VOLTS.max - VOLTS.min)) * WIDTH;
const y = (milliamps: number) => TOP + HEIGHT - (milliamps / MOST_CURRENT) * HEIGHT;
const curve = computed(() =>
  Array.from({ length: 121 }, (_, i) => {
    const volts = VOLTS.min + (i / 120) * (VOLTS.max - VOLTS.min);
    return `${x(volts).toFixed(1)},${y(currentAt(state.material, volts)).toFixed(1)}`;
  }).join(' '),
);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <svg
        viewBox="0 0 150 84"
        role="img"
        class="w-full rounded-box bg-neutral text-neutral-content"
        data-theme="science-lab-dark"
        :aria-label="t('chips.junctionPicture')"
      >
        <rect x="18" y="22" width="47" height="40" :fill="CRYSTAL_COLORS.donor" opacity="0.85" />
        <rect x="85" y="22" width="47" height="40" :fill="CRYSTAL_COLORS.acceptor" opacity="0.85" />
        <rect :x="75 - width * 14" y="22" :width="width * 28" height="40" fill="#141a2b" />
        <circle v-if="glow" cx="75" cy="42" r="16" :fill="glow" opacity="0.85" />
        <text x="26" y="18" font-size="5.4" fill="currentColor">{{ t('chips.shortKind.n') }}</text>
        <text x="110" y="18" font-size="5.4" fill="currentColor">{{ t('chips.shortKind.p') }}</text>
        <text x="75" y="76" font-size="5.4" text-anchor="middle" fill="currentColor">{{ t('chips.emptyZone') }}</text>
      </svg>
      <svg viewBox="0 0 150 64" role="img" class="w-full text-base-content" :aria-label="t('chips.curve')">
        <line :x1="LEFT" :x2="LEFT + WIDTH" :y1="y(0)" :y2="y(0)" stroke="currentColor" stroke-width="0.3" opacity="0.6" />
        <line :x1="x(0)" :x2="x(0)" :y1="TOP" :y2="TOP + HEIGHT" stroke="currentColor" stroke-width="0.3" opacity="0.6" />
        <polyline :points="curve" fill="none" class="stroke-primary" stroke-width="1.4" />
        <circle :cx="x(state.volts)" :cy="y(current)" r="2" class="fill-primary" />
        <text :x="LEFT" y="60" font-size="4.2" fill="currentColor">{{ n(VOLTS.min) }} V</text>
        <text :x="LEFT + WIDTH" y="60" font-size="4.2" text-anchor="end" fill="currentColor">{{ n(VOLTS.max) }} V</text>
        <text :x="LEFT - 2" :y="TOP + 3" font-size="4.2" text-anchor="end" fill="currentColor">{{ n(MOST_CURRENT) }}</text>
      </svg>
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.material" class="self-start" :label="t('chips.material.label')" :options="materials" />
      <SlRange
        v-model="state.volts"
        :label="t('chips.voltage')"
        :value-text="`${n(state.volts, { maximumFractionDigits: 2 })} V`"
        v-bind="VOLTS"
      />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('chips.current') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(current, { maximumFractionDigits: 2 }) }} mA</dd>
        <dt>{{ t('chips.opensAt') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(MATERIALS[state.material].drop, { maximumFractionDigits: 2 }) }} V</dd>
        <dt>{{ t('chips.bandGap') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(MATERIALS[state.material].gap, { maximumFractionDigits: 2 }) }} eV</dd>
        <template v-if="light">
          <dt>{{ t('chips.sendsOut') }}</dt>
          <dd class="text-right font-extrabold tabular-nums">{{ n(light) }} nm</dd>
        </template>
      </dl>
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`chips.diode.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`chips.diode.${situation}`" />
      </div>
      <LevelText text="chips.diode.about" />
    </div>
  </div>
</template>
