<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlSelect } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import ElementTable from './ElementTable.vue';
import { registerElementTexts } from './elementTexts';
import TableLegend from './TableLegend.vue';
import { tableScene } from './tableScene';
import { type View, VIEWS } from './tableView';

registerElementTexts();
const { t } = useI18n();
const router = useRouter();

const mode = ref<'flat' | 'blocks'>('flat');
const modes = computed(() => (['flat', 'blocks'] as const).map((value) => ({ value, label: t(`elements.mode.${value}`) })));
const view = ref<View>('category');
const views = computed(() => VIEWS.map((value) => ({ value, label: t(`elements.view.${value}`) })));
const celsius = ref(20);
const kelvin = computed(() => celsius.value + 273.15);

const setup = tableScene(
  () => ({ view: view.value, kelvin: kelvin.value }),
  (symbol) => router.push(`/chemistry/elements/${symbol}`),
);
</script>

<template>
  <TopicPage topic="elements">
    <section class="flex flex-col gap-4">
      <div class="flex min-h-14 flex-wrap items-center gap-4">
        <SlChoice v-model="mode" :label="t('elements.mode.label')" :options="modes" />
        <div class="flex items-center gap-2 text-sm">
          <span aria-hidden="true">{{ t('elements.view.label') }}</span>
          <SlSelect v-model="view" :label="t('elements.view.label')" :options="views" />
        </div>
        <SlRange
          v-if="view === 'matter'"
          v-model="celsius"
          class="max-w-xs"
          :label="t('elements.temperature')"
          :value-text="`${celsius} °C`"
          :min="-273"
          :max="6000"
        />
      </div>
      <TableLegend :view="view" />
      <ElementTable v-if="mode === 'flat'" :view="view" :kelvin="kelvin" />
      <SceneView v-else class="h-[65dvh] min-h-80 rounded-box bg-chemistry" :setup="setup" :label="t('elements.scene3d')" />
    </section>
  </TopicPage>
</template>
