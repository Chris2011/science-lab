<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlButton } from '@/shared/ui';
import SceneView from './SceneView.vue';
import type { SceneSetup } from './stage';
import { useZoomGestures } from './useZoomGestures';
import { clampDepth } from './zoomLayers';
import ZoomRuler, { type ZoomStep } from './ZoomRuler.vue';

/**
 * A scene with stages to zoom through: the ruler, the picture and a panel with the text of the current stage (default slot).
 * `depth` is the wanted stage, between two whole numbers while moving. The colour comes from outside as a class.
 * `ruler`, `hint` and `next` replace the words about zooming when the stages are something else, such as stations of a way.
 */
const depth = defineModel<number>('depth', { required: true });
const { steps, setup, label, title, ruler, hint, next } = defineProps<{
  steps: ZoomStep[];
  setup: SceneSetup;
  label: string;
  /** The heading of the panel, when it says more than the ruler. */
  title?: string;
  ruler?: string;
  hint?: string;
  next?: string;
}>();
const { t } = useI18n();

const area = useTemplateRef('area');
useZoomGestures(area, depth, () => steps.length);
const stage = computed(() => Math.round(depth.value));
</script>

<template>
  <section data-theme="science-lab-dark" class="overflow-hidden rounded-box text-neutral-content">
    <div class="grid lg:grid-cols-[auto_minmax(0,1fr)_21rem]">
      <div class="order-2 p-4 lg:order-1 lg:max-w-44 lg:self-center lg:p-2">
        <ZoomRuler v-model="depth" :steps="steps" :label="ruler ?? t('zoom.ruler')" />
      </div>
      <div ref="area" class="relative order-1 lg:order-2">
        <SceneView class="h-[52dvh] min-h-72 bg-transparent lg:h-[70dvh]" :setup="setup" :label="label" />
        <p v-if="depth < 0.5" class="pointer-events-none absolute inset-x-0 bottom-4 px-14 text-center text-sm">
          {{ hint ?? t('zoom.hint') }}
        </p>
      </div>
      <!-- the height is reserved for the longest text, so the picture does not jump between stages -->
      <div class="order-3 flex min-h-88 flex-col gap-4 bg-neutral/25 p-5 lg:min-h-0">
        <h2 class="text-2xl font-bold">{{ title ?? steps[stage]!.name }}</h2>
        <slot />
        <SlButton v-if="stage < steps.length - 1" class="mt-auto self-start" @click="depth = clampDepth(stage + 1, steps.length)">
          {{ next ?? t('zoom.deeper') }}
        </SlButton>
        <SlButton v-else class="mt-auto self-start" @click="depth = 0">{{ t('zoom.restart') }}</SlButton>
      </div>
    </div>
  </section>
</template>
