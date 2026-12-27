<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { SlButton, SlIcon } from '@/shared/ui';
import { KNOWN_MOLECULES, type KnownMolecule } from './knownMolecules';

/** The molecules to find. Unfound ones show only their formula as a hint; found ones their name, and a click builds them again. */
const { found } = defineProps<{ found: ReadonlySet<string> }>();
const emit = defineEmits<{ show: [molecule: KnownMolecule] }>();
const { t } = useI18n();
</script>

<template>
  <section class="flex flex-col gap-3">
    <h2 class="text-2xl font-bold">{{ t('bonding.collection', { found: found.size, all: KNOWN_MOLECULES.length }) }}</h2>
    <ul class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      <li v-for="molecule in KNOWN_MOLECULES" :key="molecule.id">
        <SlButton
          v-if="found.has(molecule.id)"
          variant="bare"
          class="flex size-full flex-col rounded-field border border-success px-3 py-2 text-left hover:bg-base-200"
          @click="emit('show', molecule)"
        >
          <span class="flex items-center gap-1 leading-tight font-bold">
            <SlIcon name="check" :size="16" class="shrink-0 text-success" />{{ t(`bonding.known.${molecule.id}.name`) }}
          </span>
          <ChemicalFormula :formula="molecule.formula" />
        </SlButton>
        <div v-else class="flex h-full flex-col rounded-field border border-dashed border-base-content/40 px-3 py-2">
          <span class="leading-tight opacity-70">{{ t('bonding.hidden') }}</span>
          <ChemicalFormula class="font-bold" :formula="molecule.formula" />
        </div>
      </li>
    </ul>
  </section>
</template>
