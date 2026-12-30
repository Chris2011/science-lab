<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type BugId, BUGS, leftAfter, situationOf, type WayId, WAYS, worksOn } from './defence';
import { DISH_COLORS } from './dishScene';

const { t, n } = useI18n();
const state = reactive<{ way: WayId; bug: BugId }>({ way: 'soap', bug: 'bacterium' });
const ways = computed(() => WAYS.map((value) => ({ value, label: t(`microbes.way.${value}`) })));
const bugs = computed(() => BUGS.map((value) => ({ value, label: t(`microbes.bug.${value}`) })));
const left = computed(() => leftAfter(state.way, state.bug));
const situation = computed(() => situationOf(state.way, state.bug));
/** Of a thousand that were there. */
const START = 1000;
const dots = computed(() => Math.max(0, Math.round(left.value * START)));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <svg
        viewBox="0 0 150 80"
        role="img"
        class="w-full rounded-box bg-neutral text-neutral-content"
        data-theme="science-lab-dark"
        :aria-label="t('microbes.defencePicture')"
      >
        <g v-for="i in 1000" :key="i">
          <circle
            v-if="i <= 1000"
            :cx="8 + ((i - 1) % 50) * 2.8"
            :cy="8 + Math.floor((i - 1) / 50) * 3.5"
            r="1.1"
            :fill="i <= dots ? DISH_COLORS.usual : '#2a3146'"
          />
        </g>
        <text x="8" y="78" font-size="5" fill="currentColor">{{ t('microbes.ofThousand', { count: n(dots) }) }}</text>
      </svg>
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.bug" :label="t('microbes.bug.label')" :options="bugs" />
      <SlChoice v-model="state.way" :label="t('microbes.way.label')" :options="ways" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('microbes.leftOver') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">
          {{ left >= 0.01 ? n(left, { style: 'percent' }) : n(left, { notation: 'scientific', maximumFractionDigits: 0 }) }}
        </dd>
        <dt>{{ t('microbes.works') }}</dt>
        <dd class="text-right font-bold">{{ t(worksOn(state.way, state.bug) ? 'microbes.yes' : 'microbes.no') }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`microbes.defence.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`microbes.defence.${situation}`" />
      </div>
      <LevelText text="microbes.defence.about" />
    </div>
  </div>
</template>
