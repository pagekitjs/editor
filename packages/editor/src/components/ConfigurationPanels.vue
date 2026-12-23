<script setup lang="ts">
import { Tabs } from '@ark-ui/vue';
import { isComponentString, isHtmlRenderFunction, isVueComponent } from '../utils';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

interface Props {
  isOverlay?: boolean;
}

withDefaults(defineProps<Props>(), {
  isOverlay: false,
});

const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;
const { t } = useI18n();
const { configurationPanels } = useUI();
const { hasSelection } = useSelectedBlock();

const activePanelId = ref('properties');
const showTabs = computed(() => configurationPanels.value.length >= 2);

const activePanel = computed(() => {
  if (hasSelection.value && configurationPanels.value.length > 0) {
    return configurationPanels.value[0];
  }

  return null;
});
</script>

<template>
  <div class="h-full w-full flex flex-col bg-ui-surface text-ui-text relative">
    <ConfigurationHeader :is-overlay="isOverlay" class="flex-none" />

    <template v-if="hasSelection">
      <Tabs.Root v-if="showTabs" v-model="activePanelId" class="flex-1 flex flex-col overflow-y-hidden">
        <Tabs.List class="Editor-UI-tabs__list">
          <Tabs.Trigger
            v-for="panel in configurationPanels"
            :key="panel.id"
            :value="panel.id!"
            class="Editor-UI-tabs__trigger"
          >
            <component
              v-if="panel.icon && (isVueComponent(panel.icon) || isComponentString(panel.icon))"
              :is="panel.icon"
              :editor="editor"
              class="w-3.5 h-3.5"
            />
            <RenderFunctionWrapper
              v-else-if="panel.icon && isHtmlRenderFunction(panel.icon)"
              :render-fn="panel.icon"
              class="w-3.5 h-3.5"
            />
            {{ panel.title }}
          </Tabs.Trigger>
        </Tabs.List>

        <div class="Editor-UI-panel__body">
          <Tabs.Content v-for="panel in configurationPanels" :key="panel.id" :value="panel.id!">
            <component
              v-if="isVueComponent(panel.render) || isComponentString(panel.render)"
              :is="panel.render"
              :editor="editor"
              :key="panel.id"
            />
            <RenderFunctionWrapper
              v-else-if="isHtmlRenderFunction(panel.render)"
              :render-fn="panel.render"
              class="h-full"
            />
          </Tabs.Content>
        </div>
      </Tabs.Root>

      <div v-else-if="activePanel" class="Editor-UI-panel__body Editor-UI-scrollbar-thin">
        <component
          v-if="isVueComponent(activePanel.render) || isComponentString(activePanel.render)"
          :is="activePanel.render"
          :editor="editor"
        />

        <RenderFunctionWrapper v-else-if="isHtmlRenderFunction(activePanel.render)" :render-fn="activePanel.render" />
      </div>
    </template>

    <!-- Empty State - No block selected -->
    <div v-else class="Editor-UI-panel__empty">
      <div class="Editor-UI-panel__empty-icon">
        <icon-adjustments-horizontal class="w-6 h-6" />
      </div>
      <h3 class="text-sm font-semibold text-ui-text mb-1">{{ t('configPanels.properties') }}</h3>
      <p class="text-xs text-ui-text-secondary max-w-55">
        {{ t('configPanels.selectedBlock') }}
      </p>
    </div>
  </div>
</template>
