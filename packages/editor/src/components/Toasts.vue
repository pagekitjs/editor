<script setup lang="ts">
import { Toast, Toaster } from '@ark-ui/vue/toast';

const { t } = useI18n();
const { toaster } = useUI();
</script>

<template>
  <Toaster :toaster="toaster" v-slot="toast">
    <Toast.Root class="Editor-UI-toast pointer-events-auto relative">
      <div class="flex-1 min-w-0">
        <Toast.Title v-if="toast.title" class="text-xs font-semibold leading-snug">
          {{ toast.title }}
        </Toast.Title>
        <Toast.Description v-if="toast.description" class="text-xs opacity-85 mt-0.5 leading-snug">
          {{ toast.description }}
        </Toast.Description>
      </div>

      <Toast.CloseTrigger
        class="inline-flex h-6 w-6 items-center justify-center rounded-md opacity-75 hover:opacity-100 cursor-pointer shrink-0 transition-opacity"
      >
        <icon-x-mark class="h-3.5 w-3.5" />
        <span class="sr-only">{{ t('common.close') }}</span>
      </Toast.CloseTrigger>
    </Toast.Root>
  </Toaster>
</template>
