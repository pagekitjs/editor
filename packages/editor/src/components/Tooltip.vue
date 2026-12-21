<script setup lang="ts">
import { Tooltip } from '@ark-ui/vue/tooltip';
import { formatShortcut } from '../utils/shortcuts';

const props = withDefaults(
  defineProps<{
    title: string;
    shortcut?: string;
    placement?: 'top' | 'bottom' | 'left' | 'right';
    disabled?: boolean;
  }>(),
  {
    placement: 'bottom',
    disabled: false,
  }
);

const formattedShortcut = computed(() => (props.shortcut ? formatShortcut(props.shortcut) : ''));
</script>

<template>
  <Tooltip.Root v-if="!disabled && title" :open-delay="220" :close-delay="60" :positioning="{ placement, gutter: 6 }">
    <Tooltip.Trigger as-child>
      <slot />
    </Tooltip.Trigger>
    <Tooltip.Positioner>
      <Tooltip.Content class="Editor-UI-tooltip data-[state=open]:animate-enter data-[state=closed]:animate-exit">
        <span>{{ title }}</span>
        <kbd v-if="formattedShortcut" class="Editor-UI-kbd">{{ formattedShortcut }}</kbd>
      </Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Root>
  <slot v-else />
</template>
