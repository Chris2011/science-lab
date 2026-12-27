<script setup lang="ts">
import { useElementVisibility, usePreferredReducedMotion, useRafFn, useResizeObserver } from '@vueuse/core';
import { onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlIconButton, SlIcon } from '@/shared/ui';
import { type RunningStage, type SceneSetup, startStage } from './stage';

/**
 * A 3D scene on a canvas. `setup` builds it once; to build a different one, give the component another `key`.
 * `label` describes the scene for screen readers; everything a click in the scene does must also work through a control beside it.
 */
const { setup, label } = defineProps<{ setup: SceneSetup; label: string }>();

const { t } = useI18n();
const canvas = useTemplateRef('canvas');
const box = useTemplateRef('box');
const visible = useElementVisibility(box);
const reduced = usePreferredReducedMotion();
const paused = ref(reduced.value === 'reduce');
const failed = ref(false);
const stage = shallowRef<RunningStage>();

function resize() {
  const { clientWidth, clientHeight } = box.value!;
  if (clientWidth > 0 && clientHeight > 0) {
    stage.value?.resize(clientWidth, clientHeight);
  }
}

onMounted(() => {
  try {
    stage.value = startStage(canvas.value!, setup);
    resize();
  } catch (error) {
    // no WebGL (old device, blocked GPU): the texts and controls around the scene still work
    console.warn('[science-lab] 3D view not available', error);
    failed.value = true;
  }
});
useResizeObserver(box, resize);
useRafFn(({ delta }) => {
  if (visible.value) {
    // after a pause of the tab the first delta is huge
    stage.value?.render(Math.min(delta / 1000, 0.1), paused.value);
  }
});
onBeforeUnmount(() => stage.value?.dispose());
</script>

<template>
  <!-- scenes lie on a dark pigment in both themes -->
  <div ref="box" data-theme="science-lab-dark" class="relative overflow-hidden text-neutral-content">
    <p v-if="failed" class="absolute inset-0 grid place-items-center p-6 text-center">{{ t('scene.failed') }}</p>
    <canvas
      v-else
      ref="canvas"
      class="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
      role="img"
      :aria-label="label"
    />
    <SlIconButton
      v-if="!failed"
      class="absolute right-3 bottom-3"
      :label="paused ? t('scene.play') : t('scene.pause')"
      @click="paused = !paused"
    >
      <SlIcon :name="paused ? 'play' : 'pause'" :size="20" />
    </SlIconButton>
  </div>
</template>
