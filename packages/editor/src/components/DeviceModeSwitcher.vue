<script setup lang="ts">
import { Popover } from '@ark-ui/vue/popover';
import ComputerDesktopIcon from '~icons/heroicons/computer-desktop';
import DeviceTabletIcon from '~icons/heroicons/device-tablet';
import DevicePhoneMobileIcon from '~icons/heroicons/device-phone-mobile';

const { t } = useI18n();
const {
  currentDevice,
  currentDeviceData,
  devicePresets,
  savedCustomDevices,
  setDeviceMode,
  addCustomDevice,
  removeCustomDevice,
} = useDeviceMode();

const showDropdown = ref(false);
const customWidth = ref(768);

const iconsMap: Record<string, any> = {
  desktop: ComputerDesktopIcon,
  tablet: DeviceTabletIcon,
  mobile: DevicePhoneMobileIcon,
};

const getIconComponent = (iconName?: string) => {
  return iconsMap[iconName || 'desktop'] || ComputerDesktopIcon;
};

const getDeviceIcon = () => {
  return getIconComponent(currentDeviceData.value.icon);
};

const handleSetDeviceMode = (deviceId: string) => {
  setDeviceMode(deviceId);
  showDropdown.value = false;
};

const applyCustomDevice = () => {
  const id = `custom-${customWidth.value}`;
  addCustomDevice({
    id,
    label: `${t('common.custom')} ${customWidth.value}px`,
    width: customWidth.value,
  });

  setDeviceMode(id);
  showDropdown.value = false;
};

const handleRemoveCustomDevice = (deviceId: string) => {
  removeCustomDevice(deviceId);
};
</script>

<script lang="ts">
export default {
  inheritAttrs: false,
};
</script>

<template>
  <Popover.Root v-model:open="showDropdown" :positioning="{ placement: 'bottom-end', gutter: 6 }">
    <Popover.Trigger as-child>
      <UiButton
        variant="plain"
        size="md"
        rounded="full"
        square
        :active="showDropdown"
        :tooltip="`${t('header.devicePreview')}: ${currentDeviceData.label}`"
      >
        <component :is="getDeviceIcon()" />
      </UiButton>
    </Popover.Trigger>
    <Popover.Positioner>
      <Popover.Content
        class="Editor-UI-popover w-68 overflow-hidden data-[state=open]:animate-enter data-[state=closed]:animate-exit"
      >
        <div class="flex items-center justify-between px-3.5 py-2.5 border-b border-ui-border">
          <h4 class="text-xs font-semibold text-ui-text m-0">{{ t('header.devicePreview') }}</h4>
          <Popover.CloseTrigger as-child>
            <UiButton variant="plain" size="sm" square>
              <icon-x-mark />
            </UiButton>
          </Popover.CloseTrigger>
        </div>

        <div class="flex flex-col gap-0.5 p-1.5">
          <button
            v-for="device in devicePresets"
            :key="device.id"
            type="button"
            class="Editor-UI-menu__item"
            :class="{ 'bg-ui-surface-active text-ui-interactive font-medium': currentDevice === device.id }"
            @click="handleSetDeviceMode(device.id)"
          >
            <component :is="getIconComponent(device.icon)" class="w-4 h-4 shrink-0" />
            <span class="flex-1 truncate">{{ device.label }}</span>
            <span class="text-xs text-ui-text-secondary">{{
              device.width === 0 ? t('header.auto') : device.width + 'px'
            }}</span>
          </button>
        </div>

        <div class="px-3.5 py-3 border-t border-ui-border">
          <h5 class="text-xs font-semibold text-ui-text mb-2">{{ t('header.customDeviceSize') }}</h5>
          <label for="custom-width" class="block text-xs text-ui-text-secondary mb-1.5">
            {{ t('header.deviceWidthPx') }}
          </label>
          <div class="flex gap-1.5">
            <input
              v-model="customWidth"
              type="number"
              id="custom-width"
              min="320"
              max="2560"
              class="Editor-UI-input flex-1"
            />
            <UiButton variant="primary" size="md" @click="applyCustomDevice">
              {{ t('header.apply') }}
            </UiButton>
          </div>

          <div v-if="savedCustomDevices.length > 0" class="mt-3">
            <h5 class="text-xs font-medium text-ui-text-secondary mb-1.5">{{ t('header.savedCustomDevices') }}</h5>
            <div class="flex flex-col gap-1">
              <div
                v-for="(device, index) in savedCustomDevices"
                :key="index"
                role="button"
                class="Editor-UI-menu__item"
                :class="{ 'bg-ui-surface-active text-ui-interactive': currentDevice === `custom-${device.width}` }"
                @click="handleSetDeviceMode(`custom-${device.width}`)"
              >
                <icon-device-tablet class="w-4 h-4 shrink-0" />
                <span class="flex-1 text-xs">{{ device.width }}px</span>
                <button
                  type="button"
                  class="p-0.5 rounded text-ui-text-secondary hover:text-ui-critical cursor-pointer"
                  @click.stop="handleRemoveCustomDevice(device.id)"
                >
                  <icon-x-mark class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Popover.Content>
    </Popover.Positioner>
  </Popover.Root>
</template>
