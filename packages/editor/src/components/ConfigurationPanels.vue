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
  <div class="h-full w-full flex flex-col bg-panel relative">
    <ConfigurationHeader :is-overlay="isOverlay" class="flex-none" />
    <template v-if="hasSelection">
      <Tabs.Root v-if="showTabs" v-model="activePanelId" class="flex-1 flex flex-col overflow-y-hidden">
        <Tabs.List class="flex border-b border-neutral-700 flex-none">
          <Tabs.Trigger
            v-for="panel in configurationPanels"
            :key="panel.id"
            :value="panel.id!"
            class="flex items-center gap-0.5 px-1.5 py-1 text-xs font-medium transition-colors border-neutral-700 text-gray-100 data-selected:border-b-2 data-selected:border-accent data-selected:text-accent hover:text-gray-300"
          >
            <component
              v-if="panel.icon && (isVueComponent(panel.icon) || isComponentString(panel.icon))"
              :is="panel.icon"
              :editor="editor"
              class="w-3 h-3"
            />
            <RenderFunctionWrapper
              v-else-if="panel.icon && isHtmlRenderFunction(panel.icon)"
              :render-fn="panel.icon"
              class="w-3 h-3"
            />
            {{ panel.title }}
          </Tabs.Trigger>
        </Tabs.List>
        <div class="flex-1 overflow-y-auto">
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

      <div v-else-if="activePanel" class="flex-1 overflow-y-auto">
        <component
          v-if="isVueComponent(activePanel.render) || isComponentString(activePanel.render)"
          :is="activePanel.render"
          :editor="editor"
        />

        <RenderFunctionWrapper v-else-if="isHtmlRenderFunction(activePanel.render)" :render-fn="activePanel.render" />
      </div>
    </template>

    <!-- Empty State - No block selected -->
    <div v-else class="h-full flex flex-col items-center justify-center p-6 text-center">
      <div class="w-16 h-16 bg-neutral-700 rounded-lg flex items-center justify-center mb-4">
        <icon-adjustments-horizontal class="w-8 h-8 text-gray-100" />
      </div>
      <h3 class="text-lg font-medium text-gray-100 mb-2">{{ t('configPanels.properties') }}</h3>
      <p class="text-sm text-gray-100 max-w-xs">
        {{ t('configPanels.selectedBlock') }}
      </p>
    </div>
  </div>
</template>
