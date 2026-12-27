<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { bodyScene, ML_PER_BALL } from './bodyScene';
import de from './de.json';
import en from './en.json';
import FlowList from './FlowList.vue';
import { ACTIVITIES, type Activity, FLOW_OF, ORGAN_COLORS, type OrganId, ORGANS } from './organs';

registerTexts({ en, de });
const { t, locale } = useI18n();

const activity = ref<Activity>('rest');
const activities = computed(() => ACTIVITIES.map((value) => ({ value, label: t(`body.activity.${value}`) })));
const selected = ref<OrganId>('heart');
const setup = bodyScene(
  () => selected.value,
  () => activity.value,
  (id) => t(`organ.${id}.name`),
  (id) => (selected.value = id),
);
</script>

<template>
  <TopicPage topic="body">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="activity" :label="t('body.choose')" :options="activities" />
      <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div class="flex flex-col gap-3">
          <!-- the labels in the scene are drawn once, so another language needs a new scene -->
          <SceneView :key="locale" class="h-[70dvh] min-h-96 rounded-box bg-biology" :setup="setup" :label="t('body.scene')" />
          <p class="text-sm">{{ t('body.balls', { ml: ML_PER_BALL }) }}</p>
        </div>
        <div class="flex flex-col gap-5">
          <ul class="flex flex-wrap gap-2" :aria-label="t('body.organs')">
            <li v-for="id in ORGANS" :key="id">
              <SlButton size="sm" :variant="id === selected ? 'primary' : 'default'" :aria-pressed="id === selected" @click="selected = id">
                <span class="size-3 rounded-full border border-base-content/40" :style="{ background: ORGAN_COLORS[id] }" />
                {{ t(`organ.${id}.name`) }}
              </SlButton>
            </li>
          </ul>
          <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
            <h2 class="text-2xl font-bold">{{ t(`organ.${selected}.name`) }}</h2>
            <LevelText class="text-lg" :text="`organ.${selected}`" />
          </div>
          <FlowList :activity="activity" :active="FLOW_OF[selected]" />
        </div>
      </div>
    </section>
  </TopicPage>
</template>
