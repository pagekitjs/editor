<script setup lang="ts">
import { ColorPicker, parseColor, type Color } from '@ark-ui/vue/color-picker';
import type { PropertyField } from '@pagekitjs/types';
import { ref } from 'vue';

interface Props {
  field: PropertyField;
}

defineProps<Props>();

const recentColors = ref<Color[]>([]);
const maxRecentColors = 8;

const value = defineModel({
  get: (val: string) => {
    try {
      return parseColor(val || '#2970FF');
    } catch {
      return parseColor('#2970FF');
    }
  },
  set: (color: Color) => color.toString('hexa'),
});

const handleValueChange = (details: { value: Color }) => {
  const existingIndex = recentColors.value.findIndex((color) => color.toHexInt() === details.value.toHexInt());
  if (existingIndex !== -1) {
    recentColors.value.splice(existingIndex, 1);
  }

  recentColors.value.unshift(details.value);

  if (recentColors.value.length > maxRecentColors) {
    recentColors.value = recentColors.value.slice(0, maxRecentColors);
  }
};
</script>

<template>
  <ColorPicker.Root v-model="value" format="rgba" class="Editor-UI-field" @value-change="handleValueChange">
    <ColorPicker.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </ColorPicker.Label>

    <div class="Editor-UI-field__control">
      <ColorPicker.Control class="Editor-UI-input-group !px-2 gap-2">
        <ColorPicker.Trigger
          class="appearance-none rounded-sm cursor-pointer inline-flex items-center justify-center outline-none h-5 w-5 shrink-0 overflow-hidden ring-1 ring-ui-border relative"
        >
          <ColorPicker.TransparencyGrid class="rounded-sm" />
          <ColorPicker.ValueSwatch class="h-5 w-5 rounded-sm" />
        </ColorPicker.Trigger>

        <ColorPicker.ChannelInput
          channel="hex"
          class="Editor-UI-input-group__input font-mono uppercase tracking-wide"
        />
      </ColorPicker.Control>
    </div>

    <ColorPicker.Positioner class="w-60 !z-50">
      <ColorPicker.Content
        class="Editor-UI-popover flex flex-col p-3 gap-3 data-[state=open]:animate-enter data-[state=closed]:animate-exit data-[state=closed]:hidden"
      >
        <ColorPicker.Area
          class="rounded-md overflow-hidden h-36 touch-none forced-color-adjust-none ring-1 ring-ui-border"
        >
          <ColorPicker.AreaBackground class="h-full rounded-md" />
          <ColorPicker.AreaThumb class="rounded-full w-3.5 h-3.5 outline-none border-2 border-white shadow-md" />
        </ColorPicker.Area>

        <div class="flex items-center gap-2">
          <ColorPicker.EyeDropperTrigger
            class="Editor-UI-button Editor-UI-button--secondary Editor-UI-button--icon Editor-UI-button--sm shrink-0"
          >
            <icon-eye-dropper class="w-3.5 h-3.5" />
          </ColorPicker.EyeDropperTrigger>

          <div class="flex flex-col gap-2 w-full">
            <ColorPicker.ChannelSlider channel="hue" class="rounded-full w-full">
              <ColorPicker.ChannelSliderTrack class="h-2 rounded-full" />
              <ColorPicker.ChannelSliderThumb
                class="h-3.5 w-3.5 cursor-pointer rounded-full outline-none border-2 border-white shadow -translate-x-1/2 -translate-y-1/2"
              />
            </ColorPicker.ChannelSlider>
            <ColorPicker.ChannelSlider channel="alpha" class="rounded-full w-full">
              <ColorPicker.TransparencyGrid class="rounded-full" />
              <ColorPicker.ChannelSliderTrack class="h-2 rounded-full" />
              <ColorPicker.ChannelSliderThumb
                class="h-3.5 w-3.5 cursor-pointer rounded-full outline-none border-2 border-white shadow -translate-x-1/2 -translate-y-1/2"
              />
            </ColorPicker.ChannelSlider>
          </div>
        </div>

        <ColorPicker.View format="rgba" class="flex gap-2">
          <ColorPicker.ChannelInput channel="hex" class="Editor-UI-input !h-7 flex-1 w-0 font-mono uppercase text-xs" />
          <ColorPicker.ChannelInput
            channel="alpha"
            class="Editor-UI-input !h-7 flex-none !w-14 text-xs tabular-nums text-center"
          />
        </ColorPicker.View>

        <div v-if="recentColors.length > 0" class="pt-2 border-t border-ui-border">
          <div class="text-[11px] font-medium text-ui-text-secondary mb-1.5">Recent</div>
          <ColorPicker.SwatchGroup class="grid grid-cols-8 gap-1.5">
            <ColorPicker.SwatchTrigger
              v-for="color in recentColors"
              :key="color.toHexInt()"
              :value="color"
              class="w-5 h-5 rounded-sm ring-1 ring-ui-border cursor-pointer hover:scale-110 transition-transform overflow-hidden"
            >
              <ColorPicker.Swatch :value="color" class="w-full h-full" />
            </ColorPicker.SwatchTrigger>
          </ColorPicker.SwatchGroup>
        </div>
      </ColorPicker.Content>
    </ColorPicker.Positioner>

    <ColorPicker.HiddenInput />
  </ColorPicker.Root>
</template>
