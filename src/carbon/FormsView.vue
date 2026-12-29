<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { atomsScene } from './atomsScene';
import { type FormId, FORMS } from './forms';

const { t } = useI18n();
const form = ref<FormId>('diamond');
const forms = computed(() =>
  (Object.keys(FORMS) as FormId[]).map((value) => ({
    value,
    label: t(`carbon.form.${value}.name`),
  })),
);
const atoms = computed(() => FORMS[form.value]());
const setup = atomsScene(() => atoms.value);
const FACTS = ['neighbours', 'hardness', 'current'] as const;
</script>

<template>
  <div class="flex flex-col gap-5">
    <SlChoice v-model="form" :label="t('carbon.form.label')" :options="forms" />
    <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView
        class="h-[44dvh] min-h-64 rounded-box bg-chemistry lg:h-[60dvh]"
        :setup="setup"
        :label="t('carbon.model', { name: t(`carbon.form.${form}.name`) })"
      />
      <div class="flex flex-col gap-5">
        <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
          <h2 class="text-2xl font-bold">
            {{ t(`carbon.form.${form}.name`) }}
          </h2>
          <LevelText class="text-lg" :text="`carbon.form.${form}`" />
        </div>
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <template v-for="fact in FACTS" :key="fact">
            <dt>{{ t(`carbon.fact.${fact}`) }}</dt>
            <dd class="font-bold">{{ t(`carbon.form.${form}.${fact}`) }}</dd>
          </template>
        </dl>
      </div>
    </div>
  </div>
</template>
