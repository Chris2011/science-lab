<script setup lang="ts">
import { computed, reactive, ref, shallowRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { elementOf } from '@/elements/elements';
import { registerElementNames } from '@/elements/elementTexts';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import { allFreeArms, ARMS, attach, type Draft, fillUp, formulaOf, MAX_ATOMS, openAtom, type Part, PARTS, strengthen } from './draft';
import { draftScene } from './draftScene';
import en from './en.json';
import KnownList from './KnownList.vue';
import { recognise } from './knownMolecules';

registerTexts({ en, de });
registerElementNames();
const { t } = useI18n();

const draft = shallowRef<Draft>([]);
const selected = ref(0);
const history = shallowRef<{ draft: Draft; selected: number }[]>([]);
const found = reactive(new Set<string>());

const free = computed(() => allFreeArms(draft.value));
const match = computed(() => recognise(draft.value));
const stronger = computed(() => strengthen(draft.value, selected.value));
const full = computed(() => draft.value.length >= MAX_ATOMS);
const canAttach = computed(() => draft.value.length === 0 || (free.value > 0 && !full.value));
const status = computed(() => {
  if (draft.value.length === 0) {
    return t('bonding.empty');
  }
  if (full.value && free.value > 0) {
    return t('bonding.full', { count: MAX_ATOMS });
  }
  return free.value > 0 ? t('bonding.free', { count: free.value }) : t('bonding.unknown');
});

function change(next: Draft, wanted = selected.value) {
  history.value = [...history.value, { draft: draft.value, selected: selected.value }];
  draft.value = next;
  const open = openAtom(next, wanted);
  selected.value = open < 0 ? wanted : open;
  if (match.value) {
    found.add(match.value.id);
  }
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
</script>

<template>
  <TopicPage topic="bonding">
    <section class="flex flex-col gap-6">
      <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <SceneView
          class="h-[38dvh] min-h-64 rounded-box bg-chemistry lg:h-[62dvh]"
          :setup="setup"
          :label="draft.length > 0 ? t('bonding.scene', { formula: formulaOf(draft) }) : t('bonding.empty')"
        />
        <div class="flex flex-col gap-5">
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
      <KnownList :found="found" @show="(molecule) => change(molecule.draft, 0)" />
    </section>
  </TopicPage>
</template>
