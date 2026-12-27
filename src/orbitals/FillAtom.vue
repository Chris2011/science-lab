<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { ELEMENTS } from '@/elements/elements';
import { registerElementNames } from '@/elements/elementTexts';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { boxesOf, fillOf, LAST_ON_LADDER, newestOf, type Orbital } from './orbitals';

/** Put electrons into an atom one by one and see which orbital takes them. */
const emit = defineEmits<{ show: [orbital: Orbital] }>();
registerElementNames();
const { t } = useI18n();

const number = ref(8);
const element = computed(() => ELEMENTS[number.value - 1]!);
const name = computed(() => t(`element.name.${element.value.symbol}`));
/** Highest energy on top. */
const rows = computed(() =>
  fillOf(element.value)
    .map((one) => ({ ...one, id: `${one.shell}${one.type}`, boxes: boxesOf(one) }))
    .toReversed(),
);
const filled = computed(() => rows.value.filter(({ count }) => count > 0).toReversed());
const newest = computed(() => newestOf(element.value, ELEMENTS[number.value - 2]));
const ARROWS = ['', '↑', '↑↓'] as const;
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div data-theme="science-lab-dark" class="flex flex-col gap-3 rounded-box bg-chemistry p-4 text-neutral-content sm:p-6">
      <p class="text-sm">{{ t('orbitals.energy') }}</p>
      <ol class="flex flex-col gap-2">
        <li v-for="row in rows" :key="row.id" class="flex items-center gap-3" :class="{ 'opacity-60': row.count === 0 }">
          <SlButton
            variant="bare"
            class="w-9 shrink-0 py-1 text-left font-bold underline"
            :aria-label="t('orbitals.showShape', { name: row.id })"
            @click="emit('show', { shell: row.shell, type: row.type, shape: 0 })"
          >
            {{ row.id }}
          </SlButton>
          <span class="flex gap-1" role="img" :aria-label="t('orbitals.electronsIn', { count: row.count, name: row.id })">
            <span
              v-for="(electrons, i) in row.boxes"
              :key="i"
              class="grid size-9 place-items-center rounded-field border border-neutral-content/60 text-lg font-bold sm:size-11"
              :class="{ 'bg-neutral/40': electrons > 0 }"
            >
              {{ ARROWS[electrons] }}
            </span>
          </span>
        </li>
      </ol>
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="number" :label="t('orbitals.electrons')" :min="1" :max="LAST_ON_LADDER" />
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ name }}</h2>
        <p class="text-lg">
          <template v-for="one in filled" :key="one.id"
            >{{ one.id }}<sup>{{ one.count }}</sup
            >{{ ' ' }}</template
          >
        </p>
        <LevelText class="text-lg" :text="`orbitals.fill.${newest.moved ? 'moved' : newest.type}`" />
      </div>
      <SlButton variant="bare" class="self-start underline" :to="`/chemistry/elements/${element.symbol}`">
        {{ t('orbitals.toElement', { name }) }}
      </SlButton>
    </div>
  </div>
</template>
