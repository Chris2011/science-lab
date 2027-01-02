<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { Element } from './elements';

/**
 * One element as it looks in the periodic table: number, symbol, name, on the colour of its view.
 * The tile itself is not a link, so it can also stand on its own on the element's page.
 */
const { element, tint, size = 'sm' } = defineProps<{ element: Element; tint: string; size?: 'sm' | 'lg' }>();
const { t } = useI18n();
</script>

<template>
  <span class="tile flex flex-col rounded-sm" :class="size === 'lg' ? 'gap-0.5 px-3 py-2' : 'px-1.5 py-1'" :style="{ '--tile': tint }">
    <span class="tabular-nums" :class="size === 'lg' ? 'text-sm' : 'text-xs'">{{ element.number }}</span>
    <span class="leading-tight font-bold" :class="size === 'lg' ? 'text-4xl' : 'text-xl'">{{ element.symbol }}</span>
    <span class="truncate" :class="size === 'lg' ? 'text-sm' : 'text-[0.65rem]'" :title="t(`element.name.${element.symbol}`)">{{
      t(`element.name.${element.symbol}`)
    }}</span>
    <span v-if="size === 'lg'" class="text-xs tabular-nums opacity-70">{{ element.mass }}</span>
  </span>
</template>

<style scoped>
/* mixed with the page colour, so the text keeps its contrast in both themes */
.tile {
  background: color-mix(in oklab, var(--tile) 38%, var(--color-base-100));
}
</style>
