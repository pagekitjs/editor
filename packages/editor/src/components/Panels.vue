<script setup lang="ts">
import { COMPOSE_EDITOR_SYMBOL } from '../constants';
import type { ComposeEditor } from '../editor';
import { isComponentString, isHtmlRenderFunction, isVueComponent } from '../utils';

const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;
const { activeSidebarPanel, sidebarPanels, sidebarCollapsed } = useUI();
const activePanel = computed(() => sidebarPanels.value.find((panel) => panel.id === activeSidebarPanel.value));
</script>

<template>
  <aside
    class="h-full border-r border-neutral-800 bg-panel text-gray-200 flex-none relative transition-all duration-300 ease-in-out"
    :class="{ 'w-75': !sidebarCollapsed, 'w-0': sidebarCollapsed }"
  >
    <div v-show="!sidebarCollapsed" class="h-full">
      <LayersPanel v-if="activeSidebarPanel === 'layers'" class="h-full" />
      <BlocksPanel v-else-if="activeSidebarPanel === 'blocks'" class="h-full" />

      <template v-else-if="activePanel">
        <component
          v-if="isVueComponent(activePanel.render) || isComponentString(activePanel.render)"
          :is="activePanel.render"
          :editor="editor"
          class="h-full"
        />
        <RenderFunctionWrapper
          v-else-if="isHtmlRenderFunction(activePanel.render)"
          :render-fn="activePanel.render"
          class="h-full"
        />
      </template>
    </div>
  </aside>
</template>
