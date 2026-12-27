<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/settings/settings';
import { SlButton } from '@/shared/ui';
import { SlCard } from '@/shared/ui';

const { t } = useI18n();
const settings = useSettings();
</script>

<template>
  <SlCard as="section">
    <h1 class="text-2xl font-semibold">{{ t('home.title') }}</h1>
    <p class="opacity-70">{{ t('home.lead') }}</p>
    <div>
      <SlButton variant="primary" @click="settings.toggleTheme()">
        {{ settings.dark ? t('home.lightTheme') : t('home.darkTheme') }}
      </SlButton>
    </div>
  </SlCard>
</template>
