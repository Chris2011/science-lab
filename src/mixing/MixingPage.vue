<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlButton, SlInput } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import { mixOf, partnersOf } from './mixing';
import MixingSlot from './MixingSlot.vue';
import MixResult from './MixResult.vue';
import { REAGENTS } from './reagents';
import ReagentTile from './ReagentTile.vue';

/**
 * The mixing bench: two places, and whatever you put in them either reacts or honestly says that it
 * does not. Dragging is one way in, picking a bottle up with a click is the other, so the bench works
 * from the keyboard too.
 */
registerTexts({ en, de });
const { t } = useI18n();

const bench = ref<[string, string]>(['', '']);
/** The bottle in the hand, waiting for a place to be clicked. */
const held = ref('');
const search = ref('');

const shelf = computed(() => {
  const wanted = search.value.trim().toLowerCase();
  return REAGENTS.filter((one) => !wanted || `${t(`reagent.${one.id}.name`)} ${one.formula}`.toLowerCase().includes(wanted));
});

/** What reacts with whatever already lies on the bench, so the shelf can point the next step out. */
const partners = computed(() => {
  const standing = bench.value.filter(Boolean);
  return standing.length === 1 ? new Set(partnersOf(standing[0]!)) : new Set<string>();
});

const mix = computed(() => (bench.value[0] && bench.value[1] ? mixOf(bench.value[0], bench.value[1]) : undefined));
const full = computed(() => Boolean(bench.value[0] && bench.value[1]));

/** Clicking a bottle takes it up, or puts it straight into the first free place. */
function take(id: string) {
  if (held.value === id) {
    held.value = '';
    return;
  }
  const free = bench.value.findIndex((one) => !one);
  if (free === -1) {
    held.value = id;
  } else {
    bench.value[free] = id;
    held.value = '';
  }
}

/** A place was clicked or something was dropped on it. An empty id means "what is in the hand". */
function put(position: 0 | 1, id: string) {
  const wanted = id || held.value;
  if (wanted) {
    bench.value[position] = wanted;
    held.value = '';
  }
}

function clearAll() {
  bench.value = ['', ''];
  held.value = '';
}
</script>

<template>
  <TopicPage topic="mixing">
    <section class="flex flex-col gap-5">
      <div class="grid gap-5 lg:grid-cols-[18rem_1fr]">
        <!-- the bench -->
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl font-bold">{{ t('mixing.bench') }}</h2>
            <SlButton v-if="bench[0] || bench[1]" size="sm" variant="ghost" @click="clearAll">{{ t('mixing.clear') }}</SlButton>
          </div>
          <div class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <MixingSlot :id="bench[0]" :position="1" @drop="(id) => put(0, id)" @clear="bench[0] = ''" />
            <span class="self-center text-3xl" aria-hidden="true">+</span>
            <MixingSlot :id="bench[1]" :position="2" @drop="(id) => put(1, id)" @clear="bench[1] = ''" />
          </div>

          <MixResult v-if="mix" :mix="mix" />
          <SlAlert v-else-if="full" tone="info">
            {{ t(bench[0] === bench[1] ? 'mixing.same' : 'mixing.nothing') }}
          </SlAlert>
          <p v-else class="opacity-70">{{ t('mixing.how') }}</p>
        </div>

        <!-- the shelf -->
        <div class="flex flex-col gap-3 lg:order-first">
          <h2 class="text-xl font-bold">{{ t('mixing.shelf') }}</h2>
          <SlInput v-model="search" type="search" :aria-label="t('mixing.search')" :placeholder="t('mixing.search')" />
          <p v-if="held" class="text-sm font-medium text-primary">
            {{ t('mixing.inHand', { name: t(`reagent.${held}.name`) }) }}
          </p>
          <ul v-if="shelf.length" class="flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1 lg:max-h-120" :aria-label="t('mixing.shelf')">
            <li v-for="reagent in shelf" :key="reagent.id">
              <ReagentTile :reagent="reagent" :held="held === reagent.id" :reacts="partners.has(reagent.id)" @click="take(reagent.id)" />
            </li>
          </ul>
          <p v-else class="py-6 text-center opacity-70">{{ t('mixing.noneFound') }}</p>
        </div>
      </div>
    </section>
  </TopicPage>
</template>
