<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { PARENT_COLORS } from './divisionScene';

const { t } = useI18n();
</script>

<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
    <li v-for="(color, parent) in PARENT_COLORS" :key="color" class="flex items-center gap-1.5">
      <span class="size-3 rounded-full" :style="{ background: color }" />{{ t(parent === 0 ? 'division.mother' : 'division.father') }}
    </li>
  </ul>
</template>
