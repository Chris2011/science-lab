<script setup lang="ts">
const { size = 'md', label } = defineProps<{ size?: 'sm' | 'md' | 'lg'; label: string }>();

const SIZES = { sm: 'loading-sm', md: 'loading-md', lg: 'loading-lg' } as const;
</script>

<template>
  <span class="flex justify-center p-8" role="status" :aria-label="label">
    <span class="loading loading-spinner text-primary" :class="SIZES[size]" />
  </span>
</template>
