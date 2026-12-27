<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlInput, SlRange } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import { BASE_COLORS } from './baseColors';
import de from './de.json';
import { type Base, BASES, cleanSequence, MAX_BASES, transcribe, translate } from './dna';
import en from './en.json';
import { helixScene } from './helixScene';

registerTexts({ en, de });
const { t } = useI18n();

const START = 'ATGGCTTGCGATGAATAA';
const sequence = ref<Base[]>(cleanSequence(START));
const text = computed({ get: () => sequence.value.join(''), set: (value: string) => (sequence.value = cleanSequence(value)) });
const open = ref(0);
const codons = computed(() => translate(sequence.value));
const setup = helixScene(() => ({ sequence: sequence.value, open: open.value / 100 }));

/** Changes one letter at random, like a copying mistake. */
function mutate() {
  const place = Math.floor(Math.random() * sequence.value.length);
  const others = BASES.filter((base) => base !== sequence.value[place]);
  sequence.value = sequence.value.map((base, i) => (i === place ? others[Math.floor(Math.random() * others.length)]! : base));
}
</script>

<template>
  <TopicPage topic="dna">
    <section class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView class="h-[55dvh] min-h-80 rounded-box bg-biology" :setup="setup" :label="t('dna.scene', { sequence: text })" />
      <div class="flex flex-col gap-5">
        <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li v-for="base in BASES" :key="base" class="flex items-center gap-1.5">
            <span class="size-3 rounded-full" :style="{ background: BASE_COLORS[base] }" />{{ t(`dna.base.${base}`) }}
          </li>
        </ul>
        <label class="flex flex-col gap-1.5 text-sm">
          {{ t('dna.sequence', { max: MAX_BASES }) }}
          <SlInput
            v-model.lazy="text"
            class="text-base tracking-widest"
            autocapitalize="characters"
            autocomplete="off"
            spellcheck="false"
          />
        </label>
        <div class="flex flex-wrap gap-2">
          <SlButton size="sm" :disabled="sequence.length === 0" @click="mutate">{{ t('dna.mutate') }}</SlButton>
          <SlButton size="sm" variant="ghost" @click="text = START">{{ t('dna.reset') }}</SlButton>
        </div>
        <SlRange v-model="open" :label="t('dna.open')" :value-text="`${open} %`" />
        <div class="flex flex-col gap-2">
          <h2 class="text-xl font-bold">{{ t('dna.copy') }}</h2>
          <p class="tracking-widest wrap-anywhere">{{ transcribe(sequence) }}</p>
          <h2 class="mt-2 text-xl font-bold">{{ t('dna.protein') }}</h2>
          <ol class="flex flex-wrap gap-2" aria-live="polite">
            <li v-for="(codon, i) in codons" :key="i" class="flex flex-col rounded-field border border-base-300 px-2.5 py-1.5">
              <span class="text-xs tracking-wider">{{ codon.letters }}</span>
              <span class="font-semibold">{{ codon.amino === '*' ? t('dna.stop') : t(`dna.amino.${codon.amino}`) }}</span>
            </li>
          </ol>
          <p v-if="codons.length === 0" class="text-sm">{{ t('dna.tooShort') }}</p>
        </div>
      </div>
    </section>
  </TopicPage>
</template>
