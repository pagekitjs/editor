<script setup lang="ts">
// import { useBreakpoints } from '../composables/breakpoints';
import { useSelectedBlock } from '../composables/selected-block';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';
import '../index.css';

const { isExtraExtraLarge } = useBreakpoints();
const { keyboardShortcuts, sidebarCollapsed, toggleSidebar, alignPropertiesPanel } = useUI();
const { hasSelection } = useSelectedBlock();
const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;

console.debug(alignPropertiesPanel.value);

const handleKeyDown = (event: KeyboardEvent) => {
  const shortcutKey = [
    event.ctrlKey && 'ctrl',
    event.metaKey && 'meta',
    event.shiftKey && 'shift',
    event.altKey && 'alt',
    event.key.toLowerCase(),
  ]
    .filter(Boolean)
    .join('+');

  const shortcut = keyboardShortcuts.value.get(shortcutKey);
  if (shortcut) {
    event.preventDefault();
    event.stopPropagation();
    shortcut.handler({ editor });
  }
};
</script>

<template>
  <div class="__compose" style="height: 100%; width: 100%" tabindex="0" @keydown="handleKeyDown">
    <div class="h-full w-full flex flex-col overflow-hidden">
      <Header />
      <main class="flex-1 flex overflow-hidden relative">
        <Sidebar />
        <div class="relative flex h-full">
          <Panels />
          <!-- Toggle Button -->
          <button
            @click="toggleSidebar"
            class="absolute -right-5 top-1/2 transform -translate-y-1/5 z-[1200] bg-panel h-12 rounded-r-lg p-[0.120rem] shadow-lg hover:bg-neutral-700 transition-all"
          >
            <icon-chevron-right v-if="sidebarCollapsed" class="w-4 h-4 text-gray-100" />
            <icon-chevron-left v-else class="w-4 h-4 text-gray-100" />
          </button>
        </div>

        <div class="flex-1 p-3 bg-gray-100 overflow-auto preview-container flex justify-center">
          <PreviewCanvas />
        </div>

        <aside
          v-if="hasSelection && !sidebarCollapsed && alignPropertiesPanel == 'right' && isExtraExtraLarge"
          class="h-full flex-none overflow-y-hidden w-70"
        >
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
