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
  <ColorPicker.Root v-model="value" format="rgba" class="flex flex-col gap-1.5" @value-change="handleValueChange">
    <ColorPicker.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </ColorPicker.Label>

    <ColorPicker.Control
      class="flex items-center h-8 px-1.5 gap-2 bg-[#262626] border border-white/8 rounded-md transition-colors hover:border-white/15 focus-within:border-accent/80 focus-within:ring-1 focus-within:ring-accent/35"
    >
      <ColorPicker.Trigger
        class="appearance-none rounded-sm cursor-pointer inline-flex items-center justify-center outline-none h-5 w-5 shrink-0 overflow-hidden ring-1 ring-white/15 relative"
      >
        <ColorPicker.TransparencyGrid class="rounded-sm" />
        <ColorPicker.ValueSwatch class="h-5 w-5 rounded-sm" />
      </ColorPicker.Trigger>

      <ColorPicker.ChannelInput
        channel="hex"
        class="appearance-none bg-transparent outline-0 w-full h-full text-[12.5px] font-mono uppercase tracking-wide text-neutral-100"
      />
    </ColorPicker.Control>

    <ColorPicker.Positioner class="w-60 z-50!">
      <ColorPicker.Content
        class="flex flex-col p-3 gap-3 rounded-lg bg-[#202020] border border-white/10 shadow-2xl data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out data-[state=closed]:hidden"
      >
        <ColorPicker.Area
          class="rounded-md overflow-hidden h-36 touch-none forced-color-adjust-none ring-1 ring-white/10"
        >
          <ColorPicker.AreaBackground class="h-full rounded-md" />
          <ColorPicker.AreaThumb class="rounded-full w-3 h-3 outline-none border-2 border-white shadow-md" />
        </ColorPicker.Area>

        <div class="flex items-center gap-2">
          <ColorPicker.EyeDropperTrigger
            class="appearance-none rounded-md cursor-pointer inline-flex outline-none relative select-none items-center justify-center bg-[#2b2b2b] border border-white/8 hover:bg-[#353535] text-neutral-200 h-7 w-7 shrink-0 transition-colors"
          >
            <icon-eye-dropper class="w-3.5 h-3.5" />
          </ColorPicker.EyeDropperTrigger>

          <div class="flex flex-col gap-2 w-full">
            <ColorPicker.ChannelSlider channel="hue" class="rounded-full w-full">
              <ColorPicker.ChannelSliderTrack class="h-2 rounded-full" />
              <ColorPicker.ChannelSliderThumb
                class="h-3 w-3 cursor-pointer rounded-full outline-none border-2 border-white shadow -translate-x-1/2 -translate-y-1/2"
              />
            </ColorPicker.ChannelSlider>
            <ColorPicker.ChannelSlider channel="alpha" class="rounded-full w-full">
              <ColorPicker.TransparencyGrid class="rounded-full" />
              <ColorPicker.ChannelSliderTrack class="h-2 rounded-full" />
              <ColorPicker.ChannelSliderThumb
                class="h-3 w-3 cursor-pointer rounded-full outline-none border-2 border-white shadow -translate-x-1/2 -translate-y-1/2"
              />
            </ColorPicker.ChannelSlider>
          </div>
        </div>

        <ColorPicker.View format="rgba" class="flex gap-2">
          <ColorPicker.ChannelInput
            channel="hex"
            class="flex-1 bg-[#2a2a2a] border border-white/8 px-2 h-7 w-0 rounded text-[12px] font-mono uppercase text-neutral-100 outline-0 focus:border-accent/80"
          />
          <ColorPicker.ChannelInput
            channel="alpha"
            class="flex-none w-14 bg-[#2a2a2a] border border-white/8 px-2 h-7 rounded text-[12px] tabular-nums text-neutral-100 text-center outline-0 focus:border-accent/80"
          />
        </ColorPicker.View>

        <div v-if="recentColors.length > 0" class="pt-1 border-t border-white/[0.07]">
          <div class="text-[11px] font-medium text-neutral-400 mb-1.5">Recent</div>
          <ColorPicker.SwatchGroup class="grid grid-cols-8 gap-1.5">
            <ColorPicker.SwatchTrigger
              v-for="color in recentColors"
              :key="color.toHexInt()"
              :value="color"
              class="w-5 h-5 rounded-sm ring-1 ring-white/15 cursor-pointer hover:scale-110 transition-transform overflow-hidden"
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
