<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BASE_COLORS } from '@/dna/baseColors';
import { BASES, transcribe, translate } from '@/dna/dna';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import ChainList from './ChainList.vue';
import { copyScene } from './copyScene';
import { KIND_COLORS, KINDS, VARIANTS } from './gene';
import { ribosomeScene } from './ribosomeScene';

const { t, n } = useI18n();
const GENE = VARIANTS.normal.sequence;
const CODONS = translate(GENE);
type Step = 'copy' | 'build';
const step = ref<Step>('copy');
const steps = computed(() =>
  (['copy', 'build'] as const).map((value) => ({
    value,
    label: t(`protein.step.${value}.name`),
  })),
);
const written = ref(12);
const linked = ref(3);
const scenes = {
  copy: copyScene(GENE, () => written.value),
  build: ribosomeScene(GENE, () => linked.value),
};
const text = computed(() => transcribe(GENE.slice(0, written.value)).replaceAll(/(.{3})/g, '$1 '));
</script>

<template>
  <div class="flex flex-col gap-5">
    <SlChoice v-model="step" :label="t('protein.step.label')" :options="steps" />
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        :key="step"
        class="h-[44dvh] min-h-72 rounded-box bg-biology lg:h-[60dvh]"
        :setup="scenes[step]"
        :label="t(`protein.step.${step}.scene`)"
      />
      <div class="flex flex-col gap-5">
        <template v-if="step === 'copy'">
          <SlRange v-model="written" :label="t('protein.written')" :value-text="n(written)" :max="GENE.length" />
          <p class="min-h-20 font-bold tracking-wider">{{ text }}</p>
        </template>
        <template v-else>
          <SlRange v-model="linked" :label="t('protein.linked')" :value-text="n(linked)" :max="CODONS.length" />
          <div>
            <SlButton size="sm" variant="primary" :disabled="linked === CODONS.length" @click="linked++">{{ t('protein.next') }}</SlButton>
          </div>
          <p class="min-h-14 text-lg" aria-live="polite">
            <template v-if="linked < CODONS.length">
              {{
                t('protein.waiting', {
                  codon: CODONS[linked]!.letters,
                  amino: t(`dna.amino.${CODONS[linked]!.amino}`),
                })
              }}
            </template>
            <template v-else>{{ t('protein.goesOn') }}</template>
          </p>
        </template>
        <div class="flex flex-col gap-2">
          <h2 class="text-2xl font-bold">
            {{ t(`protein.step.${step}.name`) }}
          </h2>
          <LevelText class="text-lg" :text="`protein.step.${step}`" />
        </div>
        <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li v-for="base in BASES" :key="base" class="flex items-center gap-1.5">
            <span class="size-3 rounded-full" :style="{ background: BASE_COLORS[base] }" />{{ base === 'T' ? t('protein.uracil') : base }}
          </li>
          <template v-if="step === 'build'">
            <li v-for="kind in KINDS" :key="kind" class="flex items-center gap-1.5">
              <span class="size-3 rounded-full" :style="{ background: KIND_COLORS[kind] }" />{{ t(`protein.kind.${kind}`) }}
            </li>
          </template>
        </ul>
      </div>
    </div>
    <ChainList v-if="step === 'build'" :codons="CODONS.slice(0, linked)" />
  </div>
</template>
