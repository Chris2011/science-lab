<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BASE_COLORS } from '@/dna/baseColors';
import dnaDe from '@/dna/de.json';
import { type Base, BASES, translate } from '@/dna/dna';
import dnaEn from '@/dna/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlButton } from '@/shared/ui';
import type { Level, TaskView } from '../exercises';
import { checkGene, makeGene, waysToWrite } from './gene';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: dnaEn, de: dnaDe });
const { t } = useI18n();
const task = makeGene(level, seededRandom(seed));
const changing = task.mode === 'change';
const start = task.mode === 'change' ? task.given : [];
const sequence = ref<Base[]>([...start]);
/** The letter that the next click replaces. */
const place = ref(0);
const MOST = task.solution.length;

function put(base: Base) {
  if (changing) {
    sequence.value = sequence.value.with(place.value, base);
  } else if (sequence.value.length < MOST) {
    sequence.value = [...sequence.value, base];
  }
}
/** In groups of three, as the cell reads them. */
const groups = computed(() =>
  Array.from({ length: Math.ceil(sequence.value.length / 3) }, (_, i) => ({
    from: i * 3,
    letters: sequence.value.slice(i * 3, i * 3 + 3),
  })),
);
const nameOf = (amino: string) => (amino === '*' ? t('dna.stop') : t(`dna.amino.${amino}`));
const wanted = task.mode === 'partner' ? [] : [...task.chain];
/** Until here the chain is read out while you write. */
const read = computed(() => (task.mode !== 'partner' && level < 5 ? translate(sequence.value) : []));
const book = task.mode === 'chain' ? [...new Set(wanted)].map((amino) => ({ amino, ways: waysToWrite(amino) })) : [];

defineExpose<TaskView>({
  check: () => checkGene(task, sequence.value),
  reveal: () => (sequence.value = [...task.solution]),
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-5">
      <h2 class="text-2xl font-bold">{{ t(`exercises.gene.ask.${task.mode}`) }}</h2>
      <p v-if="task.mode === 'partner'" class="flex flex-wrap gap-1.5" :aria-label="task.given.join(' ')">
        <span
          v-for="(base, i) in task.given"
          :key="i"
          class="grid size-10 place-items-center rounded-field text-lg font-bold text-neutral"
          :style="{ background: BASE_COLORS[base] }"
          >{{ base }}</span
        >
      </p>
      <ol v-else class="flex flex-wrap gap-2" :aria-label="t('exercises.gene.wanted')">
        <li v-for="(amino, i) in wanted" :key="i" class="rounded-field bg-biology px-3 py-1.5 font-semibold text-neutral-content">
          {{ nameOf(amino) }}
        </li>
      </ol>
      <div class="flex flex-col gap-3 rounded-box border border-base-300 p-4">
        <div class="flex min-h-10 flex-wrap gap-x-4 gap-y-2" role="group" :aria-label="t('exercises.gene.yours')">
          <span v-for="{ from, letters } in groups" :key="from" class="flex gap-1">
            <SlButton
              v-for="(base, k) in letters"
              :key="k"
              square
              size="sm"
              variant="bare"
              class="grid size-9 place-items-center rounded-field text-lg font-bold text-neutral"
              :class="{ 'outline-3 outline-offset-2 outline-primary': changing && place === from + k }"
              :style="{ background: BASE_COLORS[base] }"
              :disabled="!changing"
              :aria-pressed="changing ? place === from + k : undefined"
              :aria-label="t('exercises.gene.letter', { number: from + k + 1, base })"
              @click="place = from + k"
              >{{ base }}</SlButton
            >
          </span>
          <span v-if="sequence.length === 0" class="self-center text-sm">{{ t('exercises.gene.empty') }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-2" role="group" :aria-label="t('exercises.gene.put')">
          <SlButton v-for="base in BASES" :key="base" :aria-label="t(`dna.base.${base}`)" @click="put(base)">
            <span class="size-3 rounded-full" :style="{ background: BASE_COLORS[base] }" />{{ base }}
          </SlButton>
          <SlButton v-if="!changing" variant="ghost" :disabled="sequence.length === 0" @click="sequence = sequence.slice(0, -1)">
            {{ t('exercises.gene.remove') }}
          </SlButton>
          <SlButton v-else variant="ghost" @click="sequence = [...start]">{{ t('exercises.gene.reset') }}</SlButton>
        </div>
      </div>
    </div>
    <div v-if="task.mode !== 'partner'" class="flex flex-col gap-5">
      <section v-if="level < 5" class="flex flex-col gap-2">
        <h3 class="text-lg font-bold">{{ t('exercises.gene.read') }}</h3>
        <ol class="flex min-h-8 flex-wrap gap-2" aria-live="polite">
          <li v-for="({ amino }, i) in read" :key="i" class="rounded-field border border-base-300 px-2 py-1">{{ nameOf(amino) }}</li>
        </ol>
      </section>
      <section v-if="book.length > 0" class="flex flex-col gap-2">
        <h3 class="text-lg font-bold">{{ t('exercises.gene.book') }}</h3>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <template v-for="{ amino, ways } in book" :key="amino">
            <dt>{{ nameOf(amino) }}</dt>
            <dd class="font-semibold tracking-wide">{{ ways.join(', ') }}</dd>
          </template>
        </dl>
      </section>
      <p v-if="changing">{{ t('exercises.gene.table') }}</p>
      <dl v-if="changing" class="columns-2 gap-x-6 text-sm">
        <div v-for="amino in 'MWFLIVSPTAYHQNKDECRG*'" :key="amino" class="mb-1 break-inside-avoid">
          <dt class="font-semibold">{{ nameOf(amino) }}</dt>
          <dd class="tracking-wide">{{ waysToWrite(amino).join(' ') }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>
