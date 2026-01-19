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
  <Popover.Root v-model:open="showDropdown" :positioning="{ placement: 'top-end', gutter: 0 }">
    <Popover.Trigger as-child>
      <UiButton variant="none" rounded="full" class="gap-1">
        <component :is="getDeviceIcon()" class="device-icon" />
        <span class="text-xs whitespace-nowrap capitalize max-w-[100px] overflow-hidden text-ellipsis">
          {{ currentDeviceData.label }}
        </span>

        <Popover.Indicator as-child>
          <icon-chevron-down class="w-3.5 h-3.5 transition-transform duration-200 data-[state=open]:rotate-180" />
        </Popover.Indicator>
      </UiButton>
    </Popover.Trigger>
    <Popover.Positioner>
      <Popover.Content class="w-70 border border-gray-600 shadow-xs overflow-hidden z-[1200] mt-1 rounded-lg bg-panel">
        <div class="flex items-center justify-between px-4 py-2 border-b border-solid border-gray-600">
          <h4 class="text-sm font-semibold text-gray-200 m-0">{{ t('header.devicePreview') }}</h4>
          <Popover.CloseTrigger as-child>
            <button
              class="rounded cursor-pointer text-gray-200 transition-all duration-200 flex items-center justify-center p-1 hover:text-gray-400"
            >
              <icon-x-mark class="w-4 h-4" />
            </button>
          </Popover.CloseTrigger>
        </div>

        <div class="flex flex-col gap-1 p-2">
          <button
            v-for="device in devicePresets"
            :key="device.id"
            class="flex items-center gap-2 hover:bg-gray-800 cursor-pointer text-left text-xs text-gray-300 transition-[background] duration-[0.2s] px-1.5 py-1.5 rounded-md border-[none]"
            :class="{ 'text-accent/50! bg-accent/20': currentDevice === device.id }"
            @click="handleSetDeviceMode(device.id)"
          >
            <component :is="getIconComponent(device.icon)" class="w-5 h-5" />
            <span class="font-bold">{{ device.label }}</span>
            <span class="text-xs ml-auto">{{ device.width === 0 ? t('header.auto') : device.width + 'px' }}</span>
          </button>
        </div>

        <div class="px-3 py-3 border-t border-gray-700">
          <h5 class="text-[13px] font-semibold text-gray-200 mt-0 mb-2 mx-0">{{ t('header.customDeviceSize') }}</h5>
          <div class="flex gap-2 items-end">
            <div class="flex-1">
              <label for="custom-width" class="block text-xs text-gray-300 mb-1">
                {{ t('header.deviceWidthPx') }}
              </label>

              <div class="flex gap-0">
                <input
                  v-model="customWidth"
                  type="number"
                  id="custom-width"
                  min="320"
                  max="2560"
                  class="w-full border-l border-y border-gray-600 text-sm px-3 py-1.5 focus:outline-none"
                />
                <button
                  class="w-full text-accent-foreground bg-accent rounded-none text-[13px] font-medium cursor-pointer transition-[background] duration-[0.2s] p-1.5 border-[none]"
                  @click="applyCustomDevice"
                >
                  {{ t('header.apply') }}
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4">
            <h5 class="text-sm">{{ t('header.savedCustomDevices') }}</h5>
            <div class="flex flex-col gap-1 mt-2">
              <div
                v-for="(device, index) in savedCustomDevices"
                :key="index"
                role="button"
                class="flex items-center gap-2 bg-neural-800 rounded text-left text-sm text-gray-200 px-2 py-1.5 cursor-pointer"
                :class="{ 'text-accent! bg-accent/8': currentDevice === `custom-${device.width}` }"
                @click="handleSetDeviceMode(`custom-${device.width}`)"
              >
                <icon-device-tablet class="w-5 h-5 flex-none" />
                <span class="flex-1">{{ device.width }}px</span>
                <button
                  class="flex-none rounded cursor-pointer text-gray-200 flex items-center justify-center transition-all duration-[0.2s] p-1 border-[none] hover:text-red-600"
                  @click.stop="handleRemoveCustomDevice(device.id)"
                >
                  <icon-x-mark />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Popover.Content>
    </Popover.Positioner>
  </Popover.Root>
</template>
