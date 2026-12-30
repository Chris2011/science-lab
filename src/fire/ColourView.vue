<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { css } from '@/senses/colour';
import { SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { colorOfSalt, energyOf, type SaltId, SALTS, situationOf } from './colours';

const { t, n } = useI18n();
const state = reactive<{ salt: SaltId; glass: boolean }>({ salt: 'sodium', glass: false });
const salts = computed(() => (Object.keys(SALTS) as SaltId[]).map((value) => ({ value, label: t(`fire.salt.${value}`) })));
const colour = computed(() => css(colorOfSalt(state.salt, state.glass)));
const lines = computed(() => SALTS[state.salt].lines);
const situation = computed(() => situationOf(state.salt, state.glass));
const [LEFT, WIDTH] = [12, 126];
const x = (nanometres: number) => LEFT + ((nanometres - 380) / (780 - 380)) * WIDTH;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <svg
        viewBox="0 0 150 92"
        role="img"
        class="w-full rounded-box bg-neutral text-neutral-content"
        data-theme="science-lab-dark"
        :aria-label="t('fire.burnerPicture')"
      >
        <path d="M68,92 V62 H82 V92 Z" fill="#7b8396" />
        <ellipse cx="75" cy="44" rx="11" ry="20" :fill="colour" opacity="0.95" />
        <ellipse cx="75" cy="52" rx="5" ry="11" fill="#5fa8ff" opacity="0.8" />
        <rect v-if="state.glass" x="4" y="4" width="142" height="84" fill="#1f3bb3" opacity="0.5" />
        <text x="8" y="14" font-size="5.6" fill="#ffffff">{{ t(`fire.salt.${state.salt}`) }}</text>
      </svg>
      <svg viewBox="0 0 150 34" role="img" class="w-full text-base-content" :aria-label="t('fire.linePicture')">
        <rect
          v-for="step in 80"
          :key="step"
          :x="LEFT + ((step - 1) / 80) * WIDTH"
          y="2"
          :width="WIDTH / 80 + 0.2"
          height="5"
          :fill="
            css([
              Math.max(0, Math.min(1, (step - 30) / 25)),
              Math.max(0, Math.min(1, (step - 8) / 20, (80 - step) / 25)),
              Math.max(0, Math.min(1, (40 - step) / 20)),
            ])
          "
        />
        <line v-for="line in lines" :key="line" :x1="x(line)" :x2="x(line)" y1="2" y2="24" stroke="currentColor" stroke-width="1.2" />
        <text v-for="mark in [400, 500, 600, 700]" :key="mark" :x="x(mark)" y="32" font-size="4.4" text-anchor="middle" fill="currentColor">
          {{ n(mark) }} nm
        </text>
      </svg>
    </div>
    <div class="flex flex-col gap-5">
      <SlSelect v-model="state.salt" class="self-start" :label="t('fire.salt.label')" :options="salts" />
      <SlToggle v-model="state.glass" :label="t('fire.glass')" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
        <template v-for="line in lines" :key="line">
          <dt>{{ t('fire.line', { length: n(line, { maximumFractionDigits: 1 }) }) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ n(energyOf(line), { maximumFractionDigits: 2 }) }} eV</dd>
        </template>
        <template v-if="lines.length === 0">
          <dt>{{ t('fire.noLines') }}</dt>
          <dd />
        </template>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`fire.colour.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`fire.colour.${situation}`" />
      </div>
      <LevelText text="fire.colour.about" />
    </div>
  </div>
</template>
