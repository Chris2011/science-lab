<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { cellScene } from './cellScene';
import de from './de.json';
import en from './en.json';
import { CELL_KINDS, type CellKind, ORGANELLE_COLORS, type OrganelleId, ORGANELLES } from './organelles';

registerTexts({ en, de });
const { t, locale } = useI18n();

const kind = ref<CellKind>('animal');
const kinds = computed(() => CELL_KINDS.map((value) => ({ value, label: t(`cell.kind.${value}`) })));
const selected = ref<OrganelleId>('nucleus');
watch(kind, (now) => {
  if (!ORGANELLES[now].includes(selected.value)) {
    selected.value = ORGANELLES[now][0]!;
  }
});
const setup = computed(() =>
  cellScene(
    kind.value,
    () => selected.value,
    (id) => t(`organelle.${id}.name`),
    (id) => (selected.value = id),
  ),
);
</script>

<template>
  <TopicPage topic="cell">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="kind" :label="t('cell.choose')" :options="kinds" />
      <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <!-- the labels in the scene are drawn once, so another language needs a new scene -->
        <SceneView
          :key="`${kind}-${locale}`"
          class="h-[58dvh] min-h-80 rounded-box bg-biology"
          :setup="setup"
          :label="t('cell.scene', { kind: t(`cell.kind.${kind}`) })"
        />
        <div class="flex flex-col gap-5">
          <ul class="flex flex-wrap gap-2" :aria-label="t('cell.parts')">
            <li v-for="id in ORGANELLES[kind]" :key="id">
              <SlButton size="sm" :variant="id === selected ? 'primary' : 'default'" :aria-pressed="id === selected" @click="selected = id">
                <span class="size-3 rounded-full border border-base-content/40" :style="{ background: ORGANELLE_COLORS[id] }" />
                {{ t(`organelle.${id}.name`) }}
              </SlButton>
            </li>
          </ul>
          <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
            <h2 class="text-2xl font-bold">{{ t(`organelle.${selected}.name`) }}</h2>
            <LevelText class="text-lg" :text="`organelle.${selected}`" />
          </div>
          <LevelText class="border-t border-base-300 pt-4" :text="`cell.about.${kind}`" />
        </div>
      </div>
    </section>
  </TopicPage>
</template>
