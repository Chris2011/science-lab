<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { seededRandom } from '@/shared/random';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { boxScene } from './boxScene';
import { chanceAllLeft, leftOf, newParticles, openWall, type Particles, situationOf, waysFor } from './disorder';

const { t, n } = useI18n();
const COUNT = 120;
const particles = shallowRef<Particles>(newParticles(COUNT, seededRandom(31)));
const left = computed(() => leftOf(particles.value));
const situation = computed(() => situationOf(particles.value, left.value));
/** Both numbers only as powers of ten; written out they would be far too long. */
const ways = computed(() => waysFor(COUNT, left.value));
const chance = computed(() => chanceAllLeft(COUNT));

/** The scene moves the time on; going back runs the same flight backwards. */
const setup = boxScene((seconds) => {
  particles.value = { ...particles.value, time: particles.value.time + seconds * particles.value.direction };
  return particles.value;
});
function open() {
  particles.value = openWall(particles.value);
}
function back() {
  particles.value = { ...particles.value, direction: -1 as const };
}
function again() {
  particles.value = newParticles(COUNT, seededRandom(Math.floor(Math.random() * 1000)));
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[54dvh]" :setup="setup" :label="t('heat.boxScene')" />
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap gap-2">
        <SlButton size="sm" :disabled="particles.open" @click="open">{{ t('heat.open') }}</SlButton>
        <SlButton size="sm" :disabled="!particles.open || particles.direction < 0" @click="back">{{ t('heat.back') }}</SlButton>
        <SlButton size="sm" variant="ghost" @click="again">{{ t('heat.again') }}</SlButton>
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-lg" aria-live="polite">
        <dt>{{ t('heat.onLeft') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">{{ n(left) }} / {{ n(COUNT) }}</dd>
        <dt>{{ t('heat.ways') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">10^{{ n(Math.round(ways)) }}</dd>
        <dt>{{ t('heat.chance') }}</dt>
        <dd class="text-right font-extrabold tabular-nums">10^{{ n(Math.round(chance)) }}</dd>
      </dl>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`heat.disorderState.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`heat.disorderState.${situation}`" />
      </div>
      <LevelText text="heat.disorderState.about" />
    </div>
  </div>
</template>
