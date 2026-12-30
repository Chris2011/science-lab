<script setup lang="ts">
import { computed, shallowRef, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { allFreeArms, type Draft, formulaOf } from '@/bonding/draft';
import MoleculeEditor from '@/bonding/MoleculeEditor.vue';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { seededRandom } from '@/shared/random';
import { checkBuild, makeBuild } from './build';
import type { Level, TaskView } from '../exercises';

const { level, seed } = defineProps<{ level: Level; seed: number }>();
const { t } = useI18n();
const task = makeBuild(level, seededRandom(seed));
const draft = shallowRef<Draft>([]);
const editor = useTemplateRef('editor');
const free = computed(() => allFreeArms(draft.value));

defineExpose<TaskView>({
  check: () => checkBuild(task, draft.value),
  reveal: () => editor.value!.load(task.solution),
});
</script>

<template>
  <MoleculeEditor ref="editor" v-model="draft">
    <div class="flex flex-col gap-1">
      <h2 class="text-2xl font-bold">{{ t('exercises.build.ask') }} <ChemicalFormula :formula="task.formula" /></h2>
      <p v-if="task.hydroxyls !== undefined" class="text-lg">{{ t('exercises.build.groups', { count: task.hydroxyls }) }}</p>
      <p>
        {{ t('exercises.build.now') }}
        <strong><ChemicalFormula v-if="draft.length > 0" :formula="formulaOf(draft)" /><template v-else>–</template></strong
        >, {{ t('exercises.build.free', { count: free }) }}
      </p>
    </div>
  </MoleculeEditor>
</template>
