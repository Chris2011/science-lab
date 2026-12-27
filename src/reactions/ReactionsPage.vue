<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerElementNames } from '@/elements/elementTexts';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlButton, SlSelect } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import { balanceOf, REACTIONS, resultOf } from './reactions';
import SpeciesTile from './SpeciesTile.vue';

registerTexts({ en, de });
registerElementNames();
const { t } = useI18n();

const id = ref(REACTIONS[0]!.id);
const choices = computed(() => REACTIONS.map((one) => ({ value: one.id, label: t(`reaction.${one.id}.name`) })));
const reaction = computed(() => REACTIONS.find((one) => one.id === id.value)!);
const amounts = ref<number[]>([]);
watch(reaction, ({ solution }) => (amounts.value = solution.map(() => 1)), { immediate: true });

const balance = computed(() => balanceOf(reaction.value, amounts.value));
const result = computed(() => resultOf(reaction.value, amounts.value));
</script>

<template>
  <TopicPage topic="reactions">
    <section class="flex flex-col gap-5">
      <SlSelect v-model="id" class="self-start" :label="t('reactions.choose')" :options="choices" />
      <div
        data-theme="science-lab-dark"
        class="flex flex-col items-center justify-center gap-4 rounded-box bg-chemistry p-5 text-neutral-content md:flex-row"
      >
        <div class="flex flex-col items-center justify-center gap-2 sm:flex-row sm:flex-wrap">
          <template v-for="(one, i) in reaction.left" :key="one.formula">
            <span v-if="i > 0" class="text-3xl" aria-hidden="true">+</span>
            <SpeciesTile v-model="amounts[i]!" :formula="one.formula" :atoms="one.atoms" />
          </template>
        </div>
        <span class="rotate-90 text-4xl md:rotate-0" role="img" :aria-label="t('reactions.becomes')">→</span>
        <div class="flex flex-col items-center justify-center gap-2 sm:flex-row sm:flex-wrap">
          <template v-for="(one, i) in reaction.right" :key="one.formula">
            <span v-if="i > 0" class="text-3xl" aria-hidden="true">+</span>
            <SpeciesTile v-model="amounts[reaction.left.length + i]!" :formula="one.formula" :atoms="one.atoms" />
          </template>
        </div>
      </div>
      <div class="grid gap-6 md:grid-cols-2">
        <table class="w-full max-w-md text-left tabular-nums">
          <thead>
            <tr class="border-b border-base-300">
              <th class="py-1.5">{{ t('reactions.atoms') }}</th>
              <th>{{ t('reactions.before') }}</th>
              <th>{{ t('reactions.after') }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in balance" :key="row.symbol" class="border-b border-base-300">
              <th class="py-1.5 font-normal">{{ t(`element.name.${row.symbol}`) }}</th>
              <td>{{ row.left }}</td>
              <td>{{ row.right }}</td>
              <td :class="row.left === row.right ? 'font-semibold text-success' : 'opacity-80'">
                {{ row.left === row.right ? t('reactions.equal') : t('reactions.unequal') }}
              </td>
            </tr>
          </tbody>
        </table>
        <div class="flex min-h-32 flex-col items-start gap-3">
          <SlAlert :tone="result === 'smallest' ? 'success' : 'info'">{{ t(`reactions.result.${result}`) }}</SlAlert>
          <SlButton v-if="result !== 'smallest'" size="sm" @click="amounts = [...reaction.solution]">{{ t('reactions.solve') }}</SlButton>
          <LevelText v-else :text="`reaction.${reaction.id}`" />
        </div>
      </div>
    </section>
  </TopicPage>
</template>
