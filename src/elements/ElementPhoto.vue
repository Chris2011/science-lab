<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { type Photo, photoOf } from './photos';

/** The photograph of an element, with the credit its licence asks for. Nothing is shown without one. */
const { symbol, name } = defineProps<{ symbol: string; name: string }>();
const { t } = useI18n();
const photo = shallowRef<Photo | undefined>();

watch(
  () => symbol,
  async (wanted) => {
    photo.value = undefined;
    const found = await photoOf(wanted);
    // a newer element may have overtaken this one while its picture was being fetched
    if (wanted === symbol) {
      photo.value = found;
    }
  },
  { immediate: true },
);
</script>

<template>
  <figure v-if="photo" class="flex flex-col gap-1">
    <img
      :src="photo.src"
      :alt="t('elements.photoOf', { name })"
      width="320"
      height="320"
      loading="lazy"
      class="w-full rounded-box object-cover"
    />
    <figcaption class="text-xs opacity-70">
      {{ t('elements.photoBy') }}
      <a :href="photo.from" target="_blank" rel="noopener noreferrer" class="underline">images-of-elements.com</a>
      {{ t('elements.photoLicence') }}
    </figcaption>
  </figure>
</template>
