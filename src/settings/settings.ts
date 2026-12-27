import { useColorMode } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed } from 'vue';

/**
 * App settings. The theme follows the OS until the user picks one; `data-theme` on <html> selects the
 * science-lab-light / science-lab-dark theme of src/app/styles.css.
 */
function settings() {
  const mode = useColorMode({ attribute: 'data-theme', modes: { light: 'science-lab-light', dark: 'science-lab-dark' } });
  const dark = computed(() => mode.value === 'dark');
  function toggleTheme() {
    mode.value = dark.value ? 'light' : 'dark';
  }
  return { mode, dark, toggleTheme };
}

export const useSettings = defineStore('settings', settings);
