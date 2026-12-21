<script setup lang="ts">
import { Accordion } from '@ark-ui/vue';
import { evaluateVisibilityRule } from '../utils';
import { hasDeviceOverride } from '../utils/responsive';
import type { PropertyField } from '@pagekitjs/types';

const { t } = useI18n();
const { selectedBlock } = useSelectedBlock();
const { engine, setBlockProperty } = useComposeEngine();
const { currentDevice, currentDeviceData } = useDeviceMode();

const propertyFields = computed(() => {
  if (!selectedBlock.value) {
    return [];
  }

  const schema = engine.getBlockSchema(selectedBlock.value.type);

  if (!schema || !schema.properties) {
    return [];
  }

  // Map 'fit' device to '_default' for visibility evaluation
  const deviceId = currentDevice.value === 'fit' ? '_default' : currentDevice.value;

  return schema.properties.filter((field: PropertyField) => {
    if (!field.visibleIf) return true;
    return evaluateVisibilityRule(field.visibleIf, selectedBlock.value?.properties || {}, deviceId);
  });
});

const hasGroupedProperties = computed(() => {
  return propertyFields.value.some((field: PropertyField) => field.group);
});

const propertyGroups = computed(() => {
  if (!hasGroupedProperties.value) return [];

  const groups = new Map<string, { id: string; label: string; fields: any[] }>();

  propertyFields.value.forEach((field: PropertyField) => {
    const groupId = field.group || 'default';
    const groupLabel = field.group || t('common.default');

    if (!groups.has(groupId)) {
      groups.set(groupId, {
        id: groupId,
        label: groupLabel,
        fields: [],
      });
    }

    groups.get(groupId)!.fields.push(field);
  });

  return Array.from(groups.values());
});

const defaultOpenGroups = computed(() => {
  if (propertyGroups.value.length === 0) {
    return [];
  }

  return [propertyGroups.value[0].id];
});

const getGroupOverrideCount = (fields: PropertyField[]) => {
  if (!selectedBlock.value || currentDevice.value === 'fit') {
    return 0;
  }

  return fields.filter((field) => {
    if (!field.responsive) return false;
    return hasDeviceOverride(selectedBlock.value?.properties?.[field.id], currentDevice.value);
  }).length;
};

const isNonDefaultDevice = computed(() => currentDevice.value !== 'fit' && currentDevice.value !== '_default');

const getPropertyValue = (propertyId: string) => {
  return selectedBlock.value?.properties?.[propertyId];
};

function updateProperty(propertyId: string, value: any) {
  if (!selectedBlock.value) {
    return;
  }

  const unwrapValue = (val: any): any => {
    const raw = toRaw(val);

    if (Array.isArray(raw)) {
      return raw.map(unwrapValue);
    }

    if (raw && typeof raw === 'object' && raw.constructor === Object) {
      return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, unwrapValue(v)]));
    }

    return raw;
  };

  setBlockProperty(selectedBlock.value.id, propertyId, unwrapValue(value));
}
</script>

<template>
  <div v-if="selectedBlock">
    <div
      v-if="isNonDefaultDevice && currentDeviceData"
      class="px-3.5 py-1.5 text-[11px] font-medium bg-ui-interactive/10 text-ui-interactive border-b border-ui-border flex items-center gap-1.5"
    >
      <span class="w-1.5 h-1.5 rounded-full bg-ui-interactive" />
      <span>Editing breakpoint: {{ currentDeviceData.label }}</span>
    </div>

    <template v-if="propertyFields.length > 0">
      <template v-if="hasGroupedProperties">
        <Accordion.Root class="w-full" :default-value="defaultOpenGroups" multiple>
          <Accordion.Item
            v-for="group in propertyGroups"
            :key="group.id"
            :value="group.id"
            class="Editor-UI-accordion__item"
          >
            <Accordion.ItemTrigger class="Editor-UI-accordion__trigger">
              <span class="flex items-center gap-2 capitalize">
                {{ group.label }}
                <span
                  v-if="getGroupOverrideCount(group.fields) > 0"
                  class="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-ui-interactive/15 text-ui-interactive"
                  :title="`${getGroupOverrideCount(group.fields)} breakpoint override(s)`"
                >
                  {{ getGroupOverrideCount(group.fields) }}
                </span>
              </span>
              <Accordion.ItemIndicator
                class="transition-transform duration-200 data-[state=open]:rotate-180 text-ui-icon"
              >
                <icon-chevron-down class="w-4 h-4" />
              </Accordion.ItemIndicator>
            </Accordion.ItemTrigger>
            <Accordion.ItemContent class="overflow-hidden">
              <div class="Editor-UI-accordion__content">
                <TransitionGroup name="property-field" tag="div" class="space-y-3.5">
                  <PropertyField
                    v-for="field in group.fields"
                    :key="field.id"
                    :field="field"
                    :model-value="getPropertyValue(field.id)"
                    @update:model-value="updateProperty(field.id, $event)"
                  />
                </TransitionGroup>
              </div>
            </Accordion.ItemContent>
          </Accordion.Item>
        </Accordion.Root>
      </template>

      <div v-else class="p-3.5">
        <TransitionGroup name="property-field" tag="div" class="space-y-3.5">
          <PropertyField
            v-for="field in propertyFields"
            :key="field.id"
            :field="field"
            :model-value="getPropertyValue(field.id)"
            @update:model-value="updateProperty(field.id, $event)"
          />
        </TransitionGroup>
      </div>
    </template>

    <div v-else class="text-center py-8 px-4">
      <p class="text-xs text-ui-text-secondary">
        {{ t('configPanels.noProperties') }}
      </p>
    </div>
  </div>
</template>
