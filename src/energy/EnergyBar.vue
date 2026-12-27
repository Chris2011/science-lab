<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ENERGIES, ENERGY_COLORS, type EnergyId } from './track';

/** One bar of fixed length: the parts change, the whole does not. */
const { energies } = defineProps<{ energies: Record<EnergyId, number> }>();
const { t, n } = useI18n();
const total = computed(() => ENERGIES.reduce((sum, id) => sum + energies[id], 0));
const joules = (value: number) => `${n(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} J`;
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex h-6 gap-0.5 overflow-hidden rounded" aria-hidden="true">
      <span v-for="id in ENERGIES" :key="id" :style="{ background: ENERGY_COLORS[id], width: `${(energies[id] / total) * 100}%` }" />
    </div>
    <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
      <template v-for="id in ENERGIES" :key="id">
        <dt class="flex items-center gap-2">
          <span class="size-3 rounded-full" :style="{ background: ENERGY_COLORS[id] }" />{{ t(`energy.kind.${id}`) }}
        </dt>
        <dd class="text-right tabular-nums">{{ joules(energies[id]) }}</dd>
      </template>
      <dt class="border-t border-base-300 pt-1 font-bold">{{ t('energy.kind.total') }}</dt>
      <dd class="border-t border-base-300 pt-1 text-right font-bold tabular-nums">{{ joules(total) }}</dd>
    </dl>
  </div>
</template>
