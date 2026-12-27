<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Activity, FLOWS, flowOf, totalFlow } from './organs';

/** Bars for the blood per minute, all at the same scale, so the three activities can be compared. */
const { activity, active } = defineProps<{ activity: Activity; active: string | null }>();
const { t, n } = useI18n();
const most = Math.max(...FLOWS.flatMap(({ flow }) => flow));
const rows = computed(() => FLOWS.map(({ id }) => ({ id, ml: flowOf(id, activity) })));
const liters = (ml: number) => `${n(ml / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 2 })} l`;
</script>

<template>
  <section class="flex flex-col gap-2" :aria-label="t('body.flow.title')">
    <h3 class="font-bold">{{ t('body.flow.title') }}</h3>
    <dl class="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 text-sm">
      <template v-for="{ id, ml } in rows" :key="id">
        <dt :class="id === active ? 'font-bold' : ''">{{ t(`body.flow.${id}`) }}</dt>
        <dd class="col-span-2 grid grid-cols-subgrid items-center">
          <span
            class="h-3 rounded-r bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            :class="active && id !== active ? 'opacity-45' : ''"
            :style="{ width: `${(ml / most) * 100}%` }"
          />
          <span class="text-right tabular-nums" :class="id === active ? 'font-bold' : ''">{{ liters(ml) }}</span>
        </dd>
      </template>
      <dt class="border-t border-base-300 pt-1 font-bold">{{ t('body.flow.total') }}</dt>
      <dd class="col-span-2 border-t border-base-300 pt-1 text-right font-bold tabular-nums">{{ liters(totalFlow(activity)) }}</dd>
    </dl>
  </section>
</template>
