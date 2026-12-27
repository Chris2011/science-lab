<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { type Element, ELEMENTS, placeOf } from './elements';
import { colorOf, type View } from './tableView';

/** The flat table: a list of links laid out on the 18 columns, so it also reads in order without the layout. */
const { view, kelvin } = defineProps<{ view: View; kelvin: number }>();
const { t } = useI18n();

function style(element: Element) {
  const { column, row } = placeOf(element);
  return { gridColumn: column, gridRow: row, '--tile': colorOf(element, view, kelvin) };
}
</script>

<template>
  <div class="overflow-x-auto pb-2">
    <ol class="grid min-w-[62rem] grid-cols-18 grid-rows-[repeat(7,auto)_0.75rem_repeat(2,auto)] gap-1">
      <li v-for="element in ELEMENTS" :key="element.symbol" :style="style(element)">
        <SlButton
          :to="`/chemistry/elements/${element.symbol}`"
          variant="bare"
          class="tile flex h-full flex-col rounded-sm px-1.5 py-1 hover:outline-2 hover:outline-base-content"
        >
          <span class="text-xs tabular-nums">{{ element.number }}</span>
          <span class="text-xl leading-tight font-bold">{{ element.symbol }}</span>
          <span class="truncate text-[0.65rem]" :title="t(`element.name.${element.symbol}`)">{{
            t(`element.name.${element.symbol}`)
          }}</span>
        </SlButton>
      </li>
    </ol>
  </div>
</template>

<style scoped>
/* mixed with the page colour, so the text keeps its contrast in both themes */
.tile {
  background: color-mix(in oklab, var(--tile) 38%, var(--color-base-100));
}
</style>
