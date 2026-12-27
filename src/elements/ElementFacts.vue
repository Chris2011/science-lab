<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/settings/settings';
import { type Element, neutronsOf, shellsOf } from './elements';

/** The numbers of an element; the level "simple" shows only the ones it explains. Unknown values are left out. */
const { element } = defineProps<{ element: Element }>();
const { t, n } = useI18n();
const settings = useSettings();

const number = (value: number | null, unit = '') => (value === null ? undefined : `${n(value, { maximumSignificantDigits: 5 })}${unit}`);
const celsius = (kelvin: number | null) => (kelvin === null ? undefined : `${n(Math.round(kelvin - 273.15))} °C`);

const facts = computed(() => {
  const simple = {
    number: String(element.number),
    neutrons: String(neutronsOf(element)),
    melts: celsius(element.melts),
    boils: celsius(element.boils),
    discovered: element.discovered === null ? t('elements.fact.ancient') : String(element.discovered),
  };
  const school = {
    mass: number(element.mass, ' u'),
    shells: shellsOf(element).join(', '),
    density: number(element.density, ' g/cm³'),
    electronegativity: number(element.electronegativity),
  };
  const advanced = {
    config: element.config,
    radius: number(element.radius, ' pm'),
    ionization: number(element.ionization, ' eV'),
  };
  const shown = { ...simple, ...(settings.level !== 'simple' && school), ...(settings.level === 'advanced' && advanced) };
  return Object.entries(shown).filter(([, value]) => value !== undefined);
});
</script>

<template>
  <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
    <template v-for="[id, value] in facts" :key="id">
      <dt class="opacity-80">{{ t(`elements.fact.${id}`) }}</dt>
      <dd class="font-semibold">{{ value }}</dd>
    </template>
  </dl>
</template>
