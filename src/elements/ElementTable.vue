<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import { type Element, ELEMENTS, placeOf } from './elements';
import ElementTile from './ElementTile.vue';
import { colorOf, type View } from './tableView';

/** The flat table: a list of links laid out on the 18 columns, so it also reads in order without the layout. */
const { view, kelvin } = defineProps<{ view: View; kelvin: number }>();
const { t } = useI18n();

function style(element: Element) {
  const { column, row } = placeOf(element);
  return { gridColumn: column, gridRow: row };
}
</script>

<template>
  <div class="overflow-x-auto pb-2">
    <ol class="grid min-w-[62rem] grid-cols-18 grid-rows-[repeat(7,auto)_0.75rem_repeat(2,auto)] gap-1">
      <li v-for="element in ELEMENTS" :key="element.symbol" :style="style(element)">
        <SlButton
          :to="`/chemistry/elements/${element.symbol}`"
          variant="bare"
          class="block h-full rounded-sm hover:outline-2 hover:outline-base-content"
          :aria-label="t(`element.name.${element.symbol}`)"
        >
          <ElementTile class="h-full" :element="element" :tint="colorOf(element, view, kelvin)" />
        </SlButton>
      </li>
    </ol>
  </div>
</template>
