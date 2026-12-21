<script setup lang="ts">
import { useSelectedBlock } from '../composables/selected-block';
import '../index.css';

const { isExtraExtraLarge } = useBreakpoints();
const { handleKeyboardEvent, sidebarCollapsed, alignPropertiesPanel, theme } = useUI();
const { hasSelection } = useSelectedBlock();

const showRightPropertiesPanel = computed(
  () => hasSelection.value && alignPropertiesPanel.value === 'right' && isExtraExtraLarge.value
);

const onDocumentKeyDown = (event: KeyboardEvent) => {
  if (handleKeyboardEvent(event)) {
    event.preventDefault();
    event.stopPropagation();
  }
};

onMounted(() => {
  document.addEventListener('keydown', onDocumentKeyDown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', onDocumentKeyDown);
});
</script>

<template>
  <div
    class="__pagekit"
    :data-editor-ui-theme="theme === 'dark' ? 'dark' : undefined"
    style="height: 100%; width: 100%"
  >
    <div class="Editor-UI-root">
      <Header />
      <main class="Editor-UI-workspace">
        <Panels />

        <div class="Editor-UI-canvas preview-container">
          <PreviewCanvas />
        </div>

        <aside v-if="showRightPropertiesPanel" class="Editor-UI-panel">
          <ConfigurationPanels />
        </aside>
      </main>
    </div>

    <BlocksPopover />
    <Toasts />
    <Modals />
    <ContextMenuOverlay />
    <DirectEditToolbar />
  </div>
</template>
