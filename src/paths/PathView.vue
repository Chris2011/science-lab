<script setup lang="ts" generic="Id extends string">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { type StageModel, stagedZoom } from '@/shared/scene/stagedZoom';
import { clampDepth } from '@/shared/scene/zoomLayers';
import ZoomView from '@/shared/scene/ZoomView.vue';
import { SlButton } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type Subject, TOPICS } from '@/topics/topics';
import de from './path.de.json';
import en from './path.en.json';

/**
 * The stations of a path, one after the other. Texts are at `<path>.station.<id>`: `short`, `name` and the three levels.
 * The slot is for what the path follows, such as the energy that is left.
 */
const { path, stations, createModels } = defineProps<{
  path: string;
  /** In the order of the way; `topic` goes deeper at that station. */
  stations: Record<Id, { subject: Subject; topic: string }>;
  createModels: () => Record<Id, StageModel>;
}>();
defineSlots<{ default(props: { id: Id }): unknown }>();
registerTexts({ en, de });
const { t, locale } = useI18n();

const COLORS: Record<Subject, string> = { chemistry: 'bg-chemistry', biology: 'bg-biology', physics: 'bg-physics' };
const ids = Object.keys(stations) as Id[];
const state = reactive({ depth: 0, on: true });
const setup = stagedZoom(
  state,
  () => {
    const models = createModels();
    return ids.map((id) => models[id]);
  },
  () => (state.depth = clampDepth(Math.round(state.depth) + 1, ids.length)),
);
const id = computed(() => ids[Math.round(state.depth)]!);
const station = computed(() => stations[id.value]);
const name = computed(() => t(`${path}.station.${id.value}.name`));
const steps = computed(() => ids.map((one) => ({ name: t(`${path}.station.${one}.short`), note: t(`subjects.${stations[one].subject}`) })));
const deeper = computed(() => TOPICS.find(({ id: topic }) => topic === station.value.topic)!);
</script>

<template>
  <!-- the labels in the scene are drawn once, so another language needs a new scene -->
  <ZoomView
    :key="locale"
    v-model:depth="state.depth"
    class="transition-colors duration-700 motion-reduce:transition-none"
    :class="COLORS[station.subject]"
    :steps="steps"
    :setup="setup"
    :label="t('path.scene', { path: t(`topics.${path}.title`), station: name })"
    :title="name"
    :ruler="t('path.stations')"
    :hint="t('path.hint')"
    :next="t('path.next')"
  >
    <LevelText :text="`${path}.station.${id}`" />
    <slot :id="id" />
    <SlButton variant="bare" class="self-start underline" :to="deeper.path">
      {{ t('path.deeper', { topic: t(`topics.${deeper.id}.title`) }) }}
    </SlButton>
  </ZoomView>
</template>
