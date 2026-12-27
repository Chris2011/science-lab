<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlRange, SlToggle } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import { WAVE_SPEED, type WaveSettings, wavelengthOf } from './waves';
import { waveScene } from './waveScene';

registerTexts({ en, de });
const { t, n } = useI18n();

const settings = reactive<WaveSettings>({ frequency: 1.6, distance: 3, both: true, opposite: false });
const setup = waveScene(() => settings);
const wavelength = computed(() => n(wavelengthOf(settings.frequency), { maximumFractionDigits: 2 }));
</script>

<template>
  <TopicPage topic="waves">
    <section class="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <SceneView class="h-[58dvh] min-h-80 rounded-box bg-physics" :setup="setup" :label="t('waves.scene')" />
      <div class="flex flex-col gap-5">
        <SlRange
          v-model="settings.frequency"
          :label="t('waves.frequency')"
          :value-text="`${n(settings.frequency)} Hz`"
          :min="0.5"
          :max="3"
          :step="0.1"
        />
        <SlToggle v-model="settings.both" :label="t('waves.both')" />
        <SlRange
          v-if="settings.both"
          v-model="settings.distance"
          :label="t('waves.distance')"
          :value-text="`${n(settings.distance)} m`"
          :min="0.5"
          :max="8"
          :step="0.1"
        />
        <SlToggle v-if="settings.both" v-model="settings.opposite" :label="t('waves.opposite')" />
        <p class="text-lg">{{ t('waves.result', { wavelength, speed: WAVE_SPEED }) }}</p>
        <p>{{ settings.both ? t('waves.lookBoth') : t('waves.lookOne') }}</p>
      </div>
    </section>
  </TopicPage>
</template>
