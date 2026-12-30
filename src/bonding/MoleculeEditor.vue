<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { elementOf } from '@/elements/elements';
import { registerElementNames } from '@/elements/elementTexts';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton } from '@/shared/ui';
import de from './de.json';
import { allFreeArms, ARMS, attach, type Draft, fillUp, formulaOf, MAX_ATOMS, openAtom, type Part, PARTS, strengthen } from './draft';
import { draftScene } from './draftScene';
import en from './en.json';

/** The model kit: scene and buttons to put a molecule together. The default slot stands above the buttons. */
const draft = defineModel<Draft>({ required: true });
defineSlots<{ default(): unknown }>();
registerTexts({ en, de });
registerElementNames();
const { t } = useI18n();

const selected = ref(0);
const history = shallowRef<{ draft: Draft; selected: number }[]>([]);
const free = computed(() => allFreeArms(draft.value));
const stronger = computed(() => strengthen(draft.value, selected.value));
const canAttach = computed(() => draft.value.length === 0 || (free.value > 0 && draft.value.length < MAX_ATOMS));

function change(next: Draft, wanted = selected.value) {
  history.value = [...history.value, { draft: draft.value, selected: selected.value }];
  draft.value = next;
  const open = openAtom(next, wanted);
  selected.value = open < 0 ? wanted : open;
}
function undo() {
  const last = history.value.at(-1)!;
  history.value = history.value.slice(0, -1);
  draft.value = last.draft;
  selected.value = last.selected;
}
// the new atom is selected next; a full one hands back to its neighbour
const add = (part: Part) => change(attach(draft.value, selected.value, part), draft.value.length);

const setup = draftScene(
  () => ({ draft: draft.value, selected: free.value > 0 ? selected.value : -1 }),
  (atom) => (selected.value = atom),
);
/** Puts in a whole molecule; it can be undone. */
defineExpose({ load: (molecule: Draft) => change(molecule, 0) });
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <SceneView
      class="h-[38dvh] min-h-64 rounded-box bg-chemistry lg:h-[62dvh]"
      :setup="setup"
      :label="draft.length > 0 ? t('bonding.scene', { formula: formulaOf(draft) }) : t('bonding.empty')"
    />
    <div class="flex flex-col gap-5">
      <slot />
      <div class="grid grid-cols-3 gap-2" role="group" :aria-label="t('bonding.add')">
        <SlButton v-for="part in PARTS" :key="part" class="h-auto flex-col gap-0 px-1 py-2" :disabled="!canAttach" @click="add(part)">
          <span class="flex items-center gap-1 text-sm font-bold sm:text-base">
            <span class="size-3 shrink-0 rounded-full border border-base-content/40" :style="{ background: elementOf(part).color }" />
            {{ t(`element.name.${part}`) }}
          </span>
          <span class="text-xs font-normal">{{ t('bonding.arms', { count: ARMS[part] }) }}</span>
        </SlButton>
      </div>
      <div class="flex flex-wrap gap-2">
        <SlButton :disabled="!stronger" @click="stronger && change(stronger)">{{ t('bonding.stronger') }}</SlButton>
        <SlButton :disabled="draft.length === 0 || !canAttach" @click="change(fillUp(draft))">{{ t('bonding.fill') }}</SlButton>
        <SlButton variant="ghost" :disabled="history.length === 0" @click="undo">{{ t('bonding.undo') }}</SlButton>
        <SlButton variant="ghost" :disabled="draft.length === 0" @click="change([], 0)">{{ t('bonding.clear') }}</SlButton>
      </div>
      <div v-if="draft.length > 1" class="flex flex-wrap items-center gap-1" role="group" :aria-label="t('bonding.select')">
        <span class="mr-1 text-sm">{{ t('bonding.select') }}</span>
        <SlButton
          v-for="(atom, i) in draft"
          :key="i"
          size="xs"
          :variant="i === selected ? 'primary' : 'default'"
          :aria-pressed="i === selected"
          @click="selected = i"
        >
          {{ atom.symbol }}{{ i + 1 }}
        </SlButton>
      </div>
    </div>
  </div>
</template>
