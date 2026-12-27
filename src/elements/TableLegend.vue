<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { CATEGORIES } from './elements';
import { CATEGORY_COLORS, MATTER_COLORS, shareColor, type View } from './tableView';

const { view } = defineProps<{ view: View }>();
const { t } = useI18n();
const entries = computed(() => {
  if (view === 'category') {
    return CATEGORIES.map((id) => ({ id, color: CATEGORY_COLORS[id], text: t(`elements.category.${id}`) }));
  }
  if (view === 'matter') {
    return Object.entries(MATTER_COLORS).map(([id, color]) => ({ id, color, text: t(`elements.matter.${id}`) }));
  }
  return [
    { id: 'low', color: shareColor(0), text: t('elements.low') },
    { id: 'high', color: shareColor(1), text: t('elements.high') },
  ];
});
</script>

<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
    <li v-for="entry in entries" :key="entry.id" class="flex items-center gap-1.5">
      <span class="size-3 rounded-full" :style="{ background: entry.color }" />{{ entry.text }}
    </li>
  </ul>
</template>
