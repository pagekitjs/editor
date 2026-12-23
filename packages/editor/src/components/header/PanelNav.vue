<script setup lang="ts">
import { isComponentString, isHtmlRenderFunction, isVueComponent } from '../../utils';
import type { ComposeEditor } from '../../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../../constants';
import LayersPanelIcon from '../LayersPanelIcon.vue';

const { t } = useI18n();
const { activeSidebarPanel, setActiveSidebarPanel, sidebarPanels, sidebarCollapsed, setSidebarCollapsed } = useUI();
const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;

const selectPanel = (panelId: string) => {
  if (activeSidebarPanel.value === panelId && !sidebarCollapsed.value) {
    setSidebarCollapsed(true);
  } else {
    setActiveSidebarPanel(panelId);
    if (sidebarCollapsed.value) {
      setSidebarCollapsed(false);
    }
  }
};

const isPanelActive = (panelId: string) => !sidebarCollapsed.value && activeSidebarPanel.value === panelId;
</script>

<template>
  <nav class="Editor-UI-panel-nav" aria-label="Editor panels">
    <UiButton
      variant="plain"
      size="md"
      rounded="full"
      square
      :active="isPanelActive('layers')"
      :tooltip="t('layers.title')"
      @click="selectPanel('layers')"
    >
      <LayersPanelIcon class="size-4.5" />
    </UiButton>

    <UiButton
      variant="plain"
      size="md"
      rounded="full"
      square
      :active="isPanelActive('blocks')"
      :tooltip="t('blocksPanel.title')"
      @click="selectPanel('blocks')"
    >
      <icon-squares-plus />
    </UiButton>

    <UiButton
      v-for="panel in sidebarPanels"
      :key="'panel-nav-' + panel.id"
      variant="plain"
      size="md"
      rounded="full"
      square
      :active="isPanelActive(panel.id!)"
      :tooltip="panel.title"
      @click="selectPanel(panel.id!)"
    >
      <component
        v-if="panel.icon && (isVueComponent(panel.icon) || isComponentString(panel.icon))"
        :is="panel.icon"
        :editor="editor"
        class="size-4.5"
      />
      <RenderFunctionWrapper
        v-else-if="panel.icon && isHtmlRenderFunction(panel.icon)"
        :render-fn="panel.icon"
        class="size-4.5 flex items-center justify-center"
      />
      <span v-else class="text-xs font-semibold">{{ panel.title.charAt(0).toUpperCase() }}</span>
    </UiButton>
  </nav>
</template>
