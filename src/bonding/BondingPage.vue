<script setup lang="ts">
import { computed, reactive, shallowRef, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import TopicPage from '@/topics/TopicPage.vue';
import { allFreeArms, type Draft, formulaOf, MAX_ATOMS } from './draft';
import KnownList from './KnownList.vue';
import { recognise } from './knownMolecules';
import MoleculeEditor from './MoleculeEditor.vue';

const { t } = useI18n();
const editor = useTemplateRef('editor');
const draft = shallowRef<Draft>([]);
const found = reactive(new Set<string>());

const match = computed(() => recognise(draft.value));
watch(match, (molecule) => molecule && found.add(molecule.id));
const status = computed(() => {
  const free = allFreeArms(draft.value);
  if (draft.value.length === 0) {
    return t('bonding.empty');
  }
  if (draft.value.length >= MAX_ATOMS && free > 0) {
    return t('bonding.full', { count: MAX_ATOMS });
  }
  return free > 0 ? t('bonding.free', { count: free }) : t('bonding.unknown');
});
</script>

<template>
  <TopicPage topic="bonding">
    <section class="flex flex-col gap-6">
      <MoleculeEditor ref="editor" v-model="draft">
        <div class="flex min-h-36 flex-col gap-1" role="status">
          <template v-if="match">
            <h2 class="text-2xl font-bold">
              {{ t(`bonding.known.${match.id}.name`) }} <ChemicalFormula class="font-normal" :formula="match.formula" />
            </h2>
            <p class="text-lg">{{ t(`bonding.known.${match.id}.fact`) }}</p>
          </template>
          <template v-else>
            <h2 class="text-2xl font-bold">
              <ChemicalFormula v-if="draft.length > 0" :formula="formulaOf(draft)" /><template v-else>{{ t('bonding.start') }}</template>
            </h2>
            <p class="text-lg">{{ status }}</p>
          </template>
        </div>
      </MoleculeEditor>
      <KnownList :found="found" @show="(molecule) => editor?.load(molecule.draft)" />
    </section>
  </TopicPage>
</template>
