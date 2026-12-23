<script setup lang="ts">
import { Dialog } from '@ark-ui/vue';
import { isVueComponent, isComponentString, isHtmlRenderFunction } from '../utils';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;
const { openModals, modals: registeredModals, closeModal } = useUI();

const modals = computed(() => {
  return openModals.value.reduce((acc: Record<string, any>, id: string) => {
    const modal = registeredModals.value.get(id);
    if (modal) {
      acc[id] = modal;
    }
    return acc;
  }, {});
});

const getSizeClasses = (size?: string) => {
  const sizeMap = {
    xs: 'max-w-xs w-full',
    sm: 'max-w-sm w-full',
    md: 'max-w-md w-full',
    lg: 'max-w-lg w-full',
    xl: 'max-w-xl w-full',
    '2xl': 'max-w-2xl w-full',
    '4xl': 'max-w-4xl w-full',
    '6xl': 'max-w-6xl w-full',
    full: 'max-w-[calc(100vw-2rem)] w-full max-h-[calc(100vh-2rem)] h-full',
  };
  return sizeMap[size as keyof typeof sizeMap] || 'max-w-md w-full';
};

const handleOpenChange = (details: { open: boolean }, modalId: string) => {
  if (!details.open) {
    closeModal(modalId);
  }
};
</script>

<template>
  <template v-for="modalId in openModals" :key="modalId">
    <Dialog.Root v-if="modals[modalId]" :open="true" @open-change="handleOpenChange($event, modalId)" :modal="true">
      <Dialog.Backdrop class="Editor-UI-modal__backdrop" />
      <Dialog.Positioner class="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Content
          :class="[
            'Editor-UI-modal__content relative overflow-auto',
            getSizeClasses(modals[modalId]?.size),
            modals[modalId]?.size !== 'full' && 'max-h-[90vh]',
          ]"
        >
          <Dialog.CloseTrigger v-if="!modals[modalId].title" as-child>
            <UiButton variant="plain" size="sm" square class="absolute top-3 right-3 z-10" @click="closeModal(modalId)">
              <icon-x-mark />
            </UiButton>
          </Dialog.CloseTrigger>

          <div v-if="modals[modalId].title" class="Editor-UI-panel__header px-5 py-3.5">
            <Dialog.Title class="Editor-UI-panel__title">
              {{ modals[modalId].title }}
            </Dialog.Title>
            <Dialog.CloseTrigger as-child>
              <UiButton variant="plain" size="sm" square @click="closeModal(modalId)">
                <icon-x-mark />
              </UiButton>
            </Dialog.CloseTrigger>
          </div>

          <component
            v-if="isVueComponent(modals[modalId].render) || isComponentString(modals[modalId].render)"
            :is="modals[modalId].render"
            :modal-id="modalId"
            :editor="editor"
          />
          <RenderFunctionWrapper
            v-else-if="isHtmlRenderFunction(modals[modalId].render)"
            :render-fn="modals[modalId].render"
          />
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  </template>
</template>
