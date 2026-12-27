<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlEmpty, SlInput } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import SubstanceGrid from './SubstanceGrid.vue';
import { SUBSTANCES } from './substances';
import { registerSubstanceTexts } from './substanceTexts';

registerSubstanceTexts();
const { t } = useI18n();
const search = ref('');
const found = computed(() => {
  const wanted = search.value.trim().toLowerCase();
  return SUBSTANCES.filter(({ id, formula }) => `${t(`substance.${id}.name`)} ${formula}`.toLowerCase().includes(wanted));
});
</script>

<template>
  <TopicPage topic="substances">
    <section class="flex flex-col gap-6">
      <SlInput v-model="search" type="search" class="max-w-sm" :aria-label="t('substances.search')" :placeholder="t('substances.search')" />
      <SubstanceGrid v-if="found.length" :substances="found" />
      <SlEmpty v-else icon="search" :title="t('substances.nothing', { search })" />
    </section>
  </TopicPage>
</template>
