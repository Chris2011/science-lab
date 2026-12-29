<script setup lang="ts">
import { useI18n } from 'vue-i18n';

/** All combinations of what the two parents pass on. The default slot draws the child in `row` and `column`. */
const { rows, columns, label, first, second } = defineProps<{
  rows: string[];
  columns: string[];
  label: string;
  /** Names of the parents: the first gives the rows. */
  first: string;
  second: string;
}>();
defineSlots<{ default(props: { row: number; column: number }): unknown }>();
const { t } = useI18n();
</script>

<template>
  <table class="w-full max-w-xl table-fixed border-collapse text-center">
    <caption class="pb-2 text-left text-sm">
      {{
        t('heredity.square', { first, second })
      }}
    </caption>
    <thead>
      <tr>
        <td :aria-label="label"></td>
        <th v-for="(column, i) in columns" :key="i" scope="col" class="py-1.5 font-bold">{{ column }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, i) in rows" :key="i">
        <th scope="row" class="font-bold">{{ row }}</th>
        <td v-for="(_, k) in columns" :key="k" class="border border-base-300 px-1 py-2 align-middle"><slot :row="i" :column="k" /></td>
      </tr>
    </tbody>
  </table>
</template>
