<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/settings/settings';
import SceneView from '@/shared/scene/SceneView.vue';
import type { SceneSetup } from '@/shared/scene/stage';
import { SlBadge, SlButton, SlEmpty, SlIcon } from '@/shared/ui';
import HazardPanel from '@/hazards/HazardPanel.vue';
import { createAtom } from './atomModel';
import ElementFacts from './ElementFacts.vue';
import { type Element, ELEMENTS, findElement, neutronsOf, shellsOf } from './elements';
import ElementPhoto from './ElementPhoto.vue';
import ElementTile from './ElementTile.vue';
import { registerElementTexts } from './elementTexts';
import { colorOf } from './tableView';

const { symbol } = defineProps<{ symbol: string }>();
registerElementTexts();
const { t } = useI18n();
const settings = useSettings();

const element = computed(() => findElement(symbol));
const name = (one: Element) => t(`element.name.${one.symbol}`);
const neighbours = computed(() => {
  const index = element.value ? element.value.number - 1 : -2;
  return { previous: ELEMENTS[index - 1], next: ELEMENTS[index + 1] };
});

const atomOf = (one: Element): SceneSetup => {
  return ({ scene, onFrame }) => {
    const atom = createAtom(shellsOf(one), one.number, neutronsOf(one), 2.7);
    scene.add(atom.group);
    onFrame(({ motion }) => atom.update(motion));
  };
};
const sceneLabel = (one: Element) =>
  t('elements.atomScene', { name: name(one), protons: one.number, neutrons: neutronsOf(one), shells: shellsOf(one).join(', ') });
</script>

<template>
  <article class="flex flex-col gap-6">
    <SlButton to="/chemistry/elements" variant="ghost" class="self-start"><SlIcon name="back" />{{ t('elements.back') }}</SlButton>
    <div v-if="element" class="grid gap-8 lg:grid-cols-[3fr_2fr]">
      <SceneView
        :key="element.symbol"
        class="h-[60dvh] min-h-80 rounded-box bg-chemistry"
        :setup="atomOf(element)"
        :label="sceneLabel(element)"
      />
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-start gap-4">
          <ElementTile :element="element" :tint="colorOf(element, 'category', 293.15)" size="lg" class="shrink-0" />
          <ElementPhoto :key="element.symbol" :symbol="element.symbol" :name="name(element)" class="w-28 shrink-0" />
          <div class="flex flex-col gap-2">
            <h1 class="text-5xl font-extrabold tracking-tight">{{ name(element) }}</h1>
            <SlBadge class="self-start">{{ t(`elements.category.${element.category}`) }}</SlBadge>
          </div>
        </div>
        <p class="text-lg">{{ t(`element.use.${element.symbol}`) }}</p>
        <ElementFacts :element="element" />
        <p class="max-w-prose leading-relaxed">{{ t(`elements.atom.${settings.level}`, { electrons: element.number }) }}</p>
        <HazardPanel :symbol="element.symbol" />
      </div>
    </div>
    <SlEmpty v-else icon="search" :title="t('notFound.title')" :text="t('elements.notFound', { symbol })" />
    <nav v-if="element" class="flex flex-wrap justify-between gap-2" :aria-label="t('topics.elements.title')">
      <SlButton v-if="neighbours.previous" :to="`/chemistry/elements/${neighbours.previous.symbol}`">
        {{ t('elements.previous', { name: name(neighbours.previous) }) }}
      </SlButton>
      <SlButton v-if="neighbours.next" class="ml-auto" :to="`/chemistry/elements/${neighbours.next.symbol}`">
        {{ t('elements.next', { name: name(neighbours.next) }) }}
      </SlButton>
    </nav>
  </article>
</template>
