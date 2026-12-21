<script setup lang="ts">
import { Select, createListCollection } from '@ark-ui/vue/select';
import ComputerDesktopIcon from '~icons/heroicons/computer-desktop';
import DeviceTabletIcon from '~icons/heroicons/device-tablet';
import DevicePhoneMobileIcon from '~icons/heroicons/device-phone-mobile';
import type { PropertyField } from '@pagekitjs/types';
import type { DevicePreset } from '../managers/devices';
import {
  isResponsiveValue,
  getDeviceValue,
  setDeviceValue,
  hasDeviceOverride,
  clearDeviceOverride,
  getOverriddenDevices,
} from '../utils/responsive';
import { isComponentString, isHtmlRenderFunction, isVueComponent } from '../utils';

interface Props {
  field: PropertyField;
  modelValue: any;
  currentDevice: string;
  availableDevices: DevicePreset[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: any];
  changeDevice: [deviceId: string];
}>();

const iconComponents: Record<string, any> = {
  desktop: ComputerDesktopIcon,
  tablet: DeviceTabletIcon,
  mobile: DevicePhoneMobileIcon,
};

const getIconComponent = (iconName?: string) => {
  return iconComponents[iconName || 'desktop'] || ComputerDesktopIcon;
};

const currentDeviceData = computed(() => {
  return props.availableDevices.find((d) => d.id === props.currentDevice) || props.availableDevices[0];
});

const hasOverride = computed(() => {
  return hasDeviceOverride(props.modelValue, props.currentDevice);
});

const overriddenDeviceIds = computed(() => {
  if (!isResponsiveValue(props.modelValue)) return [];
  return getOverriddenDevices(props.modelValue);
});

const overriddenDevices = computed(() => {
  return props.availableDevices.filter((d) => overriddenDeviceIds.value.includes(d.id));
});

const currentValue = computed(() => {
  return getDeviceValue(props.modelValue, props.currentDevice);
});

const handleValueUpdate = (newValue: any) => {
  const responsiveValue = setDeviceValue(props.modelValue, props.currentDevice, newValue);
  emit('update:modelValue', responsiveValue);
};

const handleClearOverride = () => {
  if (!isResponsiveValue(props.modelValue)) return;

  const updated = clearDeviceOverride(props.modelValue, props.currentDevice);
  emit('update:modelValue', updated);
};

const handleDeviceSelect = (details: { value: string[] }) => {
  const [deviceId] = details.value;
  if (deviceId && deviceId !== props.currentDevice) {
    emit('changeDevice', deviceId);
  }
};

const deviceCollection = computed(() => {
  return createListCollection({
    items: props.availableDevices.map((device) => ({
      label: device.label,
      value: device.id,
      icon: device.icon,
    })),
  });
});

const { propertyFields: propertyFieldConfigs } = useUI();

const fieldRenderer = computed(() => {
  const config = propertyFieldConfigs.value.get(props.field.type);
  return config?.render;
});
</script>

<template>
  <div class="relative">
    <div class="flex items-center justify-end gap-1.5 mb-1">
      <div v-if="overriddenDevices.length > 0" class="flex items-center gap-1 mr-auto">
        <button
          v-for="device in overriddenDevices"
          :key="device.id"
          type="button"
          class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer"
          :class="
            device.id === currentDevice
              ? 'bg-ui-interactive/15 text-ui-interactive'
              : 'bg-ui-surface-hover text-ui-text-secondary hover:text-ui-text'
          "
          :title="`Override on ${device.label} (click to switch)`"
          @click="emit('changeDevice', device.id)"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-ui-interactive" />
          {{ device.label }}
        </button>
      </div>

      <UiButton
        v-if="hasOverride"
        variant="plain"
        size="sm"
        square
        tooltip="Reset to default value"
        @click="handleClearOverride"
      >
        <icon-arrow-uturn-left class="w-3.5 h-3.5" />
      </UiButton>

      <!-- Device Selector -->
      <Select.Root
        :model-value="[currentDevice]"
        :collection="deviceCollection"
        @value-change="handleDeviceSelect"
        :positioning="{ strategy: 'fixed', placement: 'bottom-end', gutter: 4 }"
      >
        <Select.Trigger
          class="Editor-UI-button Editor-UI-button--plain Editor-UI-button--icon Editor-UI-button--sm"
          :title="currentDeviceData.label"
        >
          <component :is="getIconComponent(currentDeviceData.icon)" class="w-3.5 h-3.5" />
        </Select.Trigger>

        <Select.Positioner>
          <Select.Content class="Editor-UI-select__content min-w-40">
            <Select.Item
              v-for="item in deviceCollection.items"
              :key="item.value"
              :item="item"
              class="Editor-UI-select__item"
            >
              <Select.ItemText class="flex items-center gap-2">
                <component :is="getIconComponent(item.icon)" class="w-4 h-4 text-ui-icon" />
                {{ item.label }}
              </Select.ItemText>

              <Select.ItemIndicator class="ml-auto text-ui-interactive">
                <icon-check class="w-4 h-4" />
              </Select.ItemIndicator>
            </Select.Item>
          </Select.Content>
        </Select.Positioner>
      </Select.Root>
    </div>

    <div>
      <component
        v-if="isVueComponent(fieldRenderer) || isComponentString(fieldRenderer)"
        :is="fieldRenderer"
        :field="field"
        :model-value="currentValue"
        @update:model-value="handleValueUpdate"
      />

      <PropertyFieldRenderWrapper
        v-else-if="isHtmlRenderFunction(fieldRenderer)"
        :render-fn="fieldRenderer"
        :field="field"
        :value="currentValue"
        :on-change="handleValueUpdate"
      />

      <div v-else class="p-2.5 rounded-lg border border-ui-critical/30 bg-ui-critical/10 text-ui-critical text-xs">
        Unknown field type: <code class="font-mono">{{ field.type }}</code>
      </div>
    </div>
  </div>
</template>
