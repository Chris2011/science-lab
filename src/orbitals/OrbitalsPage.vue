<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import FillAtom from './FillAtom.vue';
import OneOrbital from './OneOrbital.vue';
import type { Orbital } from './orbitals';
import type { OrbitalState } from './orbitalScene';

registerTexts({ en, de });
const { t } = useI18n();

type View = 'shape' | 'fill';
const view = ref<View>('shape');
const views = computed(() => (['shape', 'fill'] as const).map((value) => ({ value, label: t(`orbitals.view.${value}`) })));

const orbital = reactive<OrbitalState>({ shell: 2, type: 'p', shape: 0, cut: false });
function show(wanted: Orbital) {
  Object.assign(orbital, wanted);
  view.value = 'shape';
}
</script>

<template>
  <TopicPage topic="orbitals">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('orbitals.choose')" :options="views" />
      <OneOrbital v-if="view === 'shape'" v-model="orbital" />
      <FillAtom v-else @show="show" />
    </section>
  </TopicPage>
</template>
