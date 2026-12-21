<script setup lang="ts">
import { Popover } from '@ark-ui/vue/popover';
import type { DropdownGroup, DropdownItem } from '../../types/ui';
import { isVueComponent } from '../../utils';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    items?: DropdownItem[];
    groups?: DropdownGroup[];
    placeholder?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    emptyText?: string;
    placement?: 'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end';
    width?: string;
  }>(),
  {
    placeholder: 'Select...',
    searchable: false,
    searchPlaceholder: 'Search...',
    emptyText: 'No items found',
    placement: 'bottom-start',
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  select: [item: DropdownItem];
}>();

const open = ref(false);
const searchQuery = ref('');
const searchInputRef = ref<HTMLInputElement | null>(null);

const normalizedGroups = computed<DropdownGroup[]>(() => {
  if (props.groups && props.groups.length > 0) {
    return props.groups;
  }
  if (props.items && props.items.length > 0) {
    return [{ id: 'default', items: props.items }];
  }
  return [];
});

const allItems = computed<DropdownItem[]>(() => normalizedGroups.value.flatMap((g) => g.items));

const activeItem = computed<DropdownItem | undefined>(() =>
  allItems.value.find((item) => item.value === props.modelValue)
);

const filteredGroups = computed<DropdownGroup[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return normalizedGroups.value;

  return normalizedGroups.value
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(q)),
    }))
    .filter((group) => group.items.length > 0);
});

watch(open, (isOpen) => {
  if (isOpen) {
    searchQuery.value = '';
    if (props.searchable) {
      nextTick(() => searchInputRef.value?.focus());
    }
  }
});

function handleSelect(item: DropdownItem) {
  if (item.disabled) return;
  emit('update:modelValue', item.value);
  emit('select', item);
  item.onClick?.();
  open.value = false;
}

function isSvgString(icon: unknown): icon is string {
  return typeof icon === 'string' && icon.trim().startsWith('<');
}
</script>

<template>
  <Popover.Root v-model:open="open" :positioning="{ placement, gutter: 6 }">
    <Popover.Trigger as-child>
      <slot name="trigger" :open="open" :active-item="activeItem">
        <button type="button" class="Editor-UI-dropdown__trigger" :data-state="open ? 'open' : 'closed'">
          <span v-if="activeItem?.icon" class="w-4 h-4 flex items-center justify-center text-ui-icon shrink-0">
            <component v-if="isVueComponent(activeItem.icon)" :is="activeItem.icon" class="w-4 h-4" />
            <span
              v-else-if="isSvgString(activeItem.icon)"
              class="w-4 h-4 [&>svg]:w-4 [&>svg]:h-4"
              v-html="activeItem.icon"
            />
            <span v-else>{{ activeItem.icon }}</span>
          </span>
          <span class="truncate">{{ activeItem?.label || placeholder }}</span>
          <icon-chevron-down
            class="w-3.5 h-3.5 text-ui-icon shrink-0 transition-transform duration-150"
            :class="{ 'rotate-180': open }"
          />
        </button>
      </slot>
    </Popover.Trigger>

    <Popover.Positioner>
      <Popover.Content
        class="Editor-UI-dropdown__content data-[state=open]:animate-enter data-[state=closed]:animate-exit"
        :style="width ? { width } : undefined"
      >
        <div v-if="searchable" class="Editor-UI-dropdown__search-wrap">
          <div class="Editor-UI-dropdown__search">
            <icon-magnifying-glass class="w-4 h-4 text-ui-text-secondary shrink-0" />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              class="Editor-UI-dropdown__search-input"
              :placeholder="searchPlaceholder"
            />
          </div>
        </div>

        <div class="Editor-UI-dropdown__list">
          <template v-if="filteredGroups.length > 0">
            <div v-for="(group, gIdx) in filteredGroups" :key="group.id || gIdx" class="Editor-UI-dropdown__group">
              <div v-if="group.label" class="Editor-UI-dropdown__group-label">
                {{ group.label }}
              </div>

              <button
                v-for="item in group.items"
                :key="item.id || item.value"
                type="button"
                class="Editor-UI-dropdown__item"
                :class="{
                  'Editor-UI-dropdown__item--active': item.value === modelValue,
                  'Editor-UI-dropdown__item--danger': item.danger,
                }"
                :disabled="item.disabled"
                @click="handleSelect(item)"
              >
                <span v-if="item.icon" class="w-4 h-4 flex items-center justify-center text-ui-icon shrink-0">
                  <component v-if="isVueComponent(item.icon)" :is="item.icon" class="w-4 h-4" />
                  <span v-else-if="isSvgString(item.icon)" class="w-4 h-4 [&>svg]:w-4 [&>svg]:h-4" v-html="item.icon" />
                  <span v-else>{{ item.icon }}</span>
                </span>

                <span class="flex-1 truncate">{{ item.label }}</span>

                <span
                  v-if="item.badge"
                  class="text-[11px] px-1.5 py-0.5 rounded bg-ui-surface-muted text-ui-text-secondary"
                >
                  {{ item.badge }}
                </span>

                <icon-chevron-right v-if="item.hasSubmenu" class="w-4 h-4 text-ui-icon shrink-0" />
              </button>
            </div>
          </template>

          <div v-else class="Editor-UI-dropdown__empty">
            {{ emptyText }}
          </div>
        </div>
      </Popover.Content>
    </Popover.Positioner>
  </Popover.Root>
</template>
