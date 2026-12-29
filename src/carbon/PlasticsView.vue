<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { atomsScene } from './atomsScene';
import { type PlasticId, plasticChain, PLASTICS } from './chains';

const { t, n } = useI18n();
/** What a single link of the chain is called and how it is written, before its double bond opens. */
const MONOMERS: Record<PlasticId, string> = {
  polyethylene: 'CH₂=CH₂',
  polypropylene: 'CH₂=CH–CH₃',
  pvc: 'CH₂=CHCl',
  polystyrene: 'CH₂=CH–C₆H₅',
  ptfe: 'CF₂=CF₂',
};
const plastic = ref<PlasticId>('polyethylene');
const units = ref(4);
const plastics = computed(() =>
  PLASTICS.map((value) => ({
    value,
    label: t(`carbon.plastic.${value}.short`),
  })),
);
const atoms = computed(() => plasticChain(plastic.value, units.value));
const setup = atomsScene(() => atoms.value);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-6">
      <SceneView
        class="h-[40dvh] min-h-64 rounded-box bg-chemistry lg:h-[54dvh]"
        :setup="setup"
        :label="
          t('carbon.piece', {
            name: t(`carbon.plastic.${plastic}.name`),
            units: n(units),
          })
        "
      />
      <section class="flex max-w-prose flex-col gap-2">
        <h2 class="text-2xl font-bold">{{ t('carbon.waste.title') }}</h2>
        <LevelText text="carbon.waste.text" />
      </section>
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="plastic" :label="t('carbon.plastic.label')" :options="plastics" />
      <SlRange v-model="units" :label="t('carbon.units')" :value-text="n(units)" :min="1" :max="12" />
      <p>
        {{ t('carbon.monomer', { name: t(`carbon.plastic.${plastic}.monomer`) }) }}
        <strong class="whitespace-nowrap">{{ MONOMERS[plastic] }}</strong>
      </p>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">
          {{ t(`carbon.plastic.${plastic}.name`) }}
        </h2>
        <LevelText class="text-lg" :text="`carbon.plastic.${plastic}`" />
      </div>
      <LevelText text="carbon.linking" />
    </div>
  </div>
</template>
