<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { SlButton, SlEmpty, SlIcon } from '@/shared/ui';
import ShapesReady from './ShapesReady.vue';
import StatesView from './StatesView.vue';
import { findSubstance } from './substances';
import { registerSubstanceTexts } from './substanceTexts';
import ZoomViewer from './ZoomViewer.vue';

const { id } = defineProps<{ id: string }>();
registerSubstanceTexts();
const { t } = useI18n();
const substance = computed(() => findSubstance(id));
</script>

<template>
  <article class="flex flex-col gap-5">
    <SlButton to="/chemistry/inside" variant="ghost" class="self-start"><SlIcon name="back" />{{ t('substances.back') }}</SlButton>
    <template v-if="substance">
      <h1 class="flex flex-wrap items-baseline gap-x-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
        {{ t(`substance.${substance.id}.name`) }}
        <ChemicalFormula class="text-2xl font-normal" :formula="substance.formula" />
      </h1>
      <ShapesReady :substances="[substance]" about>
        <ZoomViewer :key="substance.id" :substance="substance" />
        <section class="flex flex-col gap-4">
          <h2 class="text-2xl font-bold">{{ t('substances.statesTitle') }}</h2>
          <StatesView :key="`states-${substance.id}`" :substance="substance" />
        </section>
      </ShapesReady>
    </template>
    <SlEmpty v-else icon="search" :title="t('notFound.title')" />
  </article>
</template>
