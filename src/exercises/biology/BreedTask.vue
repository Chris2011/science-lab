<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import heredityDe from '@/heredity/de.json';
import heredityEn from '@/heredity/en.json';
import type { PeaId } from '@/heredity/cross';
import PeaIcon from '@/heredity/PeaIcon.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { seededRandom } from '@/shared/random';
import { SlSelect } from '@/shared/ui';
import { checkBreed, childrenOf, type Choice, type GeneId, GENES, looksOf, makeBreed, startOf } from './breed';
import type { Level, TaskView } from '../exercises';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
registerTexts({ en: heredityEn, de: heredityDe });
const { t, n } = useI18n();
const task = makeBreed(level, seededRandom(seed));
const choices = reactive<[Choice, Choice]>([startOf(task), startOf(task)]);
const names = task.species === 'pea' ? (['first', 'second'] as const) : (['mother', 'father'] as const);
const optionsOf = (gene: GeneId) =>
  Object.keys(GENES[gene]).map((value) => ({ value, label: gene === 'blood' ? value : t(`heredity.${gene}.${value}`) }));
const rows = computed(() => childrenOf(task, choices).filter(({ look, share }) => share > 0 || task.wanted[look]! > 0));
const lookName = (look: string) => (task.species === 'pea' ? t(`heredity.pea.${look}`) : t('exercises.breed.blood', { group: look }));
/** Until here the outcome can be seen while choosing. */
const SHOWN = 2;

defineExpose<TaskView>({
  check: () => checkBreed(task, choices),
  reveal: () => task.solution.forEach((choice, i) => (choices[i] = { ...choice })),
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <div class="flex flex-col gap-4">
      <h2 class="text-2xl font-bold">{{ t(`exercises.breed.ask.${task.species}`, { total: n(task.total) }) }}</h2>
      <table class="w-full text-left tabular-nums">
        <thead>
          <tr class="border-b border-base-300">
            <td></td>
            <th class="py-1.5 text-right">{{ t('exercises.breed.wanted') }}</th>
            <th v-if="level <= SHOWN" class="text-right">{{ t('exercises.breed.yours') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="{ look, share } in level <= SHOWN ? rows : rows.filter((row) => task.wanted[row.look]! > 0)"
            :key="look"
            class="border-b border-base-300"
          >
            <th class="flex items-center gap-2 py-1.5 font-normal">
              <PeaIcon v-if="task.species === 'pea'" :pea="look as PeaId" />{{ lookName(look) }}
            </th>
            <td class="text-right text-lg font-bold">{{ n(task.wanted[look]!) }}</td>
            <td v-if="level <= SHOWN" class="text-right">{{ n(share * task.total) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-sm">{{ t('exercises.breed.average') }}</p>
    </div>
    <div class="flex flex-col gap-5">
      <div v-for="(name, i) in names" :key="name" class="flex flex-col gap-2" role="group" :aria-label="t(`heredity.${name}`)">
        <h3 class="text-lg font-bold" aria-hidden="true">{{ t(`heredity.${name}`) }}</h3>
        <p v-if="task.parents">{{ t('exercises.breed.looks', { look: t(`heredity.pea.${task.parents[i]}`) }) }}</p>
        <div class="flex flex-wrap items-center gap-2">
          <PeaIcon v-if="task.species === 'pea'" :pea="looksOf(choices[i]!)" />
          <SlSelect
            v-for="gene in task.genes"
            :key="gene"
            :model-value="choices[i]![gene]!"
            :label="t(`exercises.breed.gene.${gene}`)"
            :options="optionsOf(gene)"
            @update:model-value="(value) => (choices[i]![gene] = value)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
