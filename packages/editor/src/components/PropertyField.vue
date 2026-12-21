<script setup lang="ts">
import type { PropertyField } from '@pagekitjs/types';
import { isComponentString, isHtmlRenderFunction, isVueComponent } from '../utils';
import ResponsivePropertyField from './ResponsivePropertyField.vue';

interface Props {
  field: PropertyField;
  modelValue: any;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [value: any];
}>();

const { propertyFields: propertyFieldConfigs } = useUI();
const { currentDevice, devicePresets, setDeviceMode } = useDeviceMode();

const availableDevices = computed(() => {
  const baseDevice = { id: '_default', label: 'All devices', width: 0, icon: 'desktop' };
  const otherDevices = devicePresets.filter((d) => d.id !== 'fit');
  return [baseDevice, ...otherDevices];
});

const responsiveCurrentDevice = computed(() => {
  return currentDevice.value === 'fit' ? '_default' : currentDevice.value;
});

const fieldRenderer = computed(() => {
  const config = propertyFieldConfigs.value.get(props.field.type);
  return config?.render;
});

const handleInput = (value: any) => {
  emit('update:modelValue', value);
};

const handleDeviceChange = (deviceId: string) => {
  const globalDeviceId = deviceId === '_default' ? 'fit' : deviceId;
  setDeviceMode(globalDeviceId);
};
</script>

<template>
  <div>
    <!-- Responsive Field Wrapper -->
    <ResponsivePropertyField
      v-if="field.responsive"
      :field="field"
      :model-value="modelValue"
      :current-device="responsiveCurrentDevice"
      :available-devices="availableDevices"
      @update:model-value="handleInput"
      @change-device="handleDeviceChange"
    />

    <!-- Regular Field -->
    <div v-else>
      <component
        v-if="isVueComponent(fieldRenderer) || isComponentString(fieldRenderer)"
        :is="fieldRenderer"
        :field="field"
        :model-value="modelValue"
        @update:model-value="handleInput"
      />

      <PropertyFieldRenderWrapper
        v-else-if="isHtmlRenderFunction(fieldRenderer)"
        :render-fn="fieldRenderer"
        :field="field"
        :value="modelValue"
        :on-change="handleInput"
      />

      <div v-else class="p-2.5 rounded-lg border border-ui-critical/30 bg-ui-critical/10 text-ui-critical text-xs">
        Unknown field type: <code class="font-mono">{{ field.type }}</code>
      </div>
    </div>

    <p v-if="field.info" class="Editor-UI-field__help">
      {{ field.info }}
    </p>
  </div>
</template>
