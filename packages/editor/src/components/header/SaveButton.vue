<script setup lang="ts">
import { Menu } from '@ark-ui/vue/menu';
import { COMPOSE_EDITOR_SYMBOL } from '../../constants';
import type { ComposeEditor } from '../../editor';
import { formatShortcut } from '../../utils/shortcuts';

const { t } = useI18n();
const { isDirty, isSaving, save, saveMenuItems } = useUI();
const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL)!;

const hasMenu = computed(() => saveMenuItems.value.length > 0);

const handleMenuSelect = (details: { value: string }) => {
  const item = saveMenuItems.value.find((i) => i.id === details.value);
  item?.onClick({ editor });
};
</script>

<template>
  <div class="Editor-UI-split-button">
    <UiButton
      variant="primary"
      size="md"
      rounded="full"
      :disabled="!isDirty"
      :loading="isSaving"
      :tooltip="t('header.save')"
      shortcut="mod+s"
      @click="save"
    >
      {{ t('header.save') }}
    </UiButton>

    <Menu.Root v-if="hasMenu" :positioning="{ placement: 'bottom-end', gutter: 6 }" @select="handleMenuSelect">
      <Menu.Trigger as-child>
        <UiButton
          variant="primary"
          size="md"
          class="Editor-UI-split-button__caret"
          :disabled="isSaving"
          :tooltip="t('header.more')"
        >
          <icon-chevron-down class="w-3.5 h-3.5" />
        </UiButton>
      </Menu.Trigger>
      <Menu.Positioner>
        <Menu.Content class="Editor-UI-menu data-[state=open]:animate-enter data-[state=closed]:animate-exit">
          <Menu.Item
            v-for="item in saveMenuItems"
            :key="item.id"
            :value="item.id"
            class="Editor-UI-menu__item"
            :class="{ 'Editor-UI-menu__item--danger': item.danger }"
          >
            <span class="flex-1">{{ item.label }}</span>
            <kbd v-if="item.shortcut" class="Editor-UI-kbd">{{ formatShortcut(item.shortcut) }}</kbd>
          </Menu.Item>
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  </div>
</template>
