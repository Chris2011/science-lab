<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BASE_COLORS } from '@/dna/baseColors';
import { type Base, BASES, translate } from '@/dna/dna';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import ChainList from './ChainList.vue';
import { effectOf, KIND_COLORS, KINDS, VARIANTS, type VariantId } from './gene';

const { t, n } = useI18n();
const NORMAL = translate(VARIANTS.normal.sequence);
const sequence = ref<Base[]>(VARIANTS.sickle.sequence);
const place = ref(VARIANTS.sickle.changed + 1);
const effect = computed(() => effectOf(sequence.value));
/** The letters in threes, so that no codon breaks at the end of a line. */
const groups = computed(() =>
  Array.from({ length: Math.ceil(sequence.value.length / 3) }, (_, i) => sequence.value.slice(i * 3, i * 3 + 3)),
);
const codons = computed(() => translate(sequence.value));

function show(id: VariantId) {
  const { sequence: next, changed } = VARIANTS[id];
  sequence.value = next;
  if (changed !== undefined) {
    place.value = changed + 1;
  }
}
const swap = (base: Base) => (sequence.value = sequence.value.with(place.value - 1, base));
const insert = () => (sequence.value = sequence.value.toSpliced(place.value - 1, 0, 'A'));
function remove() {
  sequence.value = sequence.value.toSpliced(place.value - 1, 1);
  place.value = Math.min(place.value, sequence.value.length);
}
const LONGEST = VARIANTS.normal.sequence.length + 6;
const SHORTEST = VARIANTS.normal.sequence.length - 6;
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-sm">{{ t('protein.examples') }}</span>
      <SlButton v-for="(_, id) in VARIANTS" :key="id" size="sm" @click="show(id)">{{ t(`protein.variant.${id}`) }}</SlButton>
    </div>
    <div class="flex flex-col gap-4 rounded-box bg-base-200 p-4">
      <p class="flex flex-wrap gap-x-2 gap-y-1 text-lg font-bold" :aria-label="sequence.join('')">
        <span v-for="(letters, codon) in groups" :key="codon" class="inline-flex">
          <span
            v-for="(base, i) in letters"
            :key="i"
            class="w-5 border-b-4 text-center"
            :class="codon * 3 + i === place - 1 ? 'rounded-t-field bg-base-content text-base-100' : ''"
            :style="{ borderColor: BASE_COLORS[base] }"
            >{{ base }}</span
          >
        </span>
      </p>
      <SlRange :key="sequence.length" v-model="place" :label="t('protein.place')" :value-text="n(place)" :min="1" :max="sequence.length" />
      <div class="flex flex-wrap gap-2">
        <SlButton v-for="base in BASES" :key="base" size="sm" :disabled="sequence[place - 1] === base" @click="swap(base)">
          {{ t('protein.swap', { base }) }}
        </SlButton>
        <SlButton size="sm" :disabled="sequence.length <= SHORTEST" @click="remove">{{ t('protein.remove') }}</SlButton>
        <SlButton size="sm" :disabled="sequence.length >= LONGEST" @click="insert">{{ t('protein.insert') }}</SlButton>
      </div>
    </div>
    <div class="grid gap-6 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <h2 class="text-xl font-bold">{{ t('protein.before') }}</h2>
        <ChainList :codons="NORMAL" />
      </div>
      <div class="flex flex-col gap-3">
        <h2 class="text-xl font-bold">{{ t('protein.after') }}</h2>
        <ChainList :codons="codons" :normal="NORMAL" />
      </div>
    </div>
    <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <li v-for="kind in KINDS" :key="kind" class="flex items-center gap-1.5">
        <span class="size-3 rounded-full" :style="{ background: KIND_COLORS[kind] }" />{{ t(`protein.kind.${kind}`) }}
      </li>
    </ul>
    <div class="flex min-h-40 max-w-prose flex-col gap-2" aria-live="polite">
      <h2 class="text-2xl font-bold">
        {{ t(`protein.effect.${effect}.name`) }}
      </h2>
      <LevelText class="text-lg" :text="`protein.effect.${effect}`" />
    </div>
  </div>
</template>
