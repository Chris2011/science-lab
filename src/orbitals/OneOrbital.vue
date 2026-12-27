<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlSelect, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { BOHR_PM, nodesOf, type OrbitalType, radiusOf, SHAPES, typesOf } from './orbitals';
import { orbitalScene, type OrbitalState, SIGN_COLORS } from './orbitalScene';

/** One orbital of hydrogen to turn around and cut open. */
const state = defineModel<OrbitalState>({ required: true });
const { t, n } = useI18n();
const setup = orbitalScene(state.value);

const shell = computed({
  get: () => String(state.value.shell),
  set: (next) => {
    state.value.shell = Number(next);
    if (!typesOf(Number(next)).includes(state.value.type)) {
      type.value = 's';
    }
  },
});
const type = computed<OrbitalType>({
  get: () => state.value.type,
  set: (next) => Object.assign(state.value, { type: next, shape: 0 }),
});
const shape = computed({ get: () => String(state.value.shape), set: (next) => (state.value.shape = Number(next)) });

const shells = ['1', '2', '3', '4'].map((value) => ({ value, label: value }));
const types = computed(() => typesOf(state.value.shell).map((value) => ({ value, label: value })));
const shapes = computed(() => SHAPES[type.value].map(({ name }, i) => ({ value: String(i), label: name })));

const name = computed(() => `${state.value.shell}${type.value}`);
const direction = computed(() => SHAPES[type.value][state.value.shape]!.name);
const facts = computed(() => {
  const { shells: round, through } = nodesOf(state.value);
  return [
    { id: 'radius', value: `${n(Math.round(radiusOf(state.value) * BOHR_PM))} pm` },
    { id: 'round', value: String(round) },
    { id: 'through', value: String(through) },
  ];
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView
      class="h-[46dvh] min-h-72 rounded-box bg-chemistry lg:h-[64dvh]"
      :setup="setup"
      :label="t('orbitals.scene', { name: `${name} ${direction}` })"
    />
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div class="flex flex-col gap-1.5">
          <span class="text-sm" aria-hidden="true">{{ t('orbitals.shell') }}</span>
          <SlChoice v-model="shell" :label="t('orbitals.shell')" :options="shells" />
        </div>
        <div class="flex flex-col gap-1.5">
          <span class="text-sm" aria-hidden="true">{{ t('orbitals.type') }}</span>
          <SlChoice v-model="type" :label="t('orbitals.type')" :options="types" />
        </div>
        <div v-if="shapes.length > 1" class="flex flex-col gap-1.5">
          <span class="text-sm" aria-hidden="true">{{ t('orbitals.shape') }}</span>
          <SlSelect v-model="shape" :label="t('orbitals.shape')" :options="shapes" />
        </div>
      </div>
      <SlToggle v-model="state.cut" :label="t('orbitals.cut')" />
      <div class="flex min-h-40 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">
          {{ name }}<sub>{{ direction }}</sub>
        </h2>
        <LevelText class="text-lg" :text="`orbitals.about.${type}`" />
      </div>
      <dl class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t border-base-300 pt-4">
        <template v-for="fact in facts" :key="fact.id">
          <dt>{{ t(`orbitals.fact.${fact.id}`) }}</dt>
          <dd class="text-right font-bold tabular-nums">{{ fact.value }}</dd>
        </template>
      </dl>
      <p class="text-sm">{{ t('orbitals.scale') }}</p>
      <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li v-for="(color, sign) in SIGN_COLORS" :key="sign" class="flex items-center gap-2">
          <span class="size-3 rounded-full border border-base-content/40" :style="{ background: color }" />{{ t(`orbitals.sign.${sign}`) }}
        </li>
      </ul>
    </div>
  </div>
</template>
