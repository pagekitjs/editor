<script setup lang="ts">
import type { BlockPopoverPromoSlide } from '../composables/blocks-popover';

interface Props {
  slides?: BlockPopoverPromoSlide[];
}

const props = withDefaults(defineProps<Props>(), {
  slides: () => [],
});

const defaultSlides: BlockPopoverPromoSlide[] = [
  {
    id: 'default-build-faster',
    title: 'Have an idea?',
    subtitle: "Let's bring it to life",
    subtitleColor: '#7c3aed',
    description: 'Hover any block on the left to preview it',
  },
  {
    id: 'default-responsive',
    title: 'Design for every screen',
    subtitle: 'Built-in responsive layouts',
    subtitleColor: '#005bd3',
    description: 'Preview changes across desktop, tablet, and mobile',
  },
  {
    id: 'default-extendable',
    title: 'Make it your own',
    subtitle: 'Customize with presets & plugins',
    subtitleColor: '#047b5d',
    description: 'Click any item in the list to insert it right away',
  },
];

const activeSlides = computed<BlockPopoverPromoSlide[]>(() => (props.slides.length > 0 ? props.slides : defaultSlides));

const activeIndex = ref(0);
const isPaused = ref(false);
let rotateTimer: ReturnType<typeof setInterval> | null = null;

const currentSlide = computed(() => activeSlides.value[activeIndex.value] ?? activeSlides.value[0]);

watch(
  activeSlides,
  (list) => {
    if (activeIndex.value >= list.length) {
      activeIndex.value = 0;
    }
  },
  { immediate: true }
);

const selectSlide = (index: number) => {
  activeIndex.value = index;
};

const handleSlideClick = (slide: BlockPopoverPromoSlide) => {
  slide.onClick?.(slide);
};

onMounted(() => {
  rotateTimer = setInterval(() => {
    if (isPaused.value || activeSlides.value.length <= 1) return;
    activeIndex.value = (activeIndex.value + 1) % activeSlides.value.length;
  }, 5000);
});

onUnmounted(() => {
  if (rotateTimer) {
    clearInterval(rotateTimer);
    rotateTimer = null;
  }
});
</script>

<template>
  <div
    class="h-full w-full flex flex-col items-center justify-between px-6 py-7 select-none"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
  >
    <div v-if="currentSlide" class="flex-1 w-full flex flex-col items-center justify-center gap-5 min-h-0">
      <!-- Heading -->
      <div class="text-center space-y-0.5">
        <p v-if="currentSlide.title" class="text-[19px] leading-tight font-medium text-ui-text tracking-tight">
          {{ currentSlide.title }}
        </p>
        <p
          v-if="currentSlide.subtitle"
          class="text-[19px] leading-tight font-medium tracking-tight"
          :style="{ color: currentSlide.subtitleColor || 'var(--editor-ui-color-interactive)' }"
        >
          {{ currentSlide.subtitle }}
        </p>
      </div>

      <!-- Visual card -->
      <div
        class="group w-full max-w-[272px] aspect-[16/11] rounded-2xl overflow-hidden bg-ui-surface border border-ui-border/80 flex items-center justify-center relative transition-all duration-200"
        :class="
          currentSlide.onClick
            ? 'cursor-pointer hover:-translate-y-0.5 hover:border-ui-border-strong/70 hover:shadow-[0_12px_34px_rgba(124,58,237,0.18),0_4px_12px_rgba(0,0,0,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-focus focus-visible:ring-offset-2 active:translate-y-0'
            : ''
        "
        :role="currentSlide.onClick ? 'button' : undefined"
        :tabindex="currentSlide.onClick ? 0 : undefined"
        style="
          box-shadow:
            0 8px 30px rgba(124, 58, 237, 0.12),
            0 2px 10px rgba(0, 0, 0, 0.04);
        "
        @click="currentSlide.onClick && handleSlideClick(currentSlide)"
        @keydown.enter.prevent="currentSlide.onClick && handleSlideClick(currentSlide)"
        @keydown.space.prevent="currentSlide.onClick && handleSlideClick(currentSlide)"
      >
        <component v-if="currentSlide.component" :is="currentSlide.component" class="w-full h-full" />
        <img
          v-else-if="currentSlide.imageUrl"
          :src="currentSlide.imageUrl"
          :alt="currentSlide.imageAlt || currentSlide.title || ''"
          class="w-full h-full object-cover transition-transform duration-300"
          :class="currentSlide.onClick ? 'group-hover:scale-[1.03]' : ''"
        />
        <div
          v-else
          class="w-full h-full flex flex-col items-center justify-center gap-2 p-5 text-center bg-gradient-to-br from-[#faf6f0] via-ui-surface to-[#f1edff] transition-transform duration-300"
          :class="currentSlide.onClick ? 'group-hover:scale-[1.02]' : ''"
        >
          <div class="flex items-center gap-1.5 opacity-85">
            <span class="w-10 h-6 rounded-md bg-ui-interactive/15 border border-ui-interactive/25" />
            <span class="w-10 h-6 rounded-md bg-[#7c3aed]/15 border border-[#7c3aed]/25" />
            <span class="w-10 h-6 rounded-md bg-[#047b5d]/15 border border-[#047b5d]/25" />
          </div>
          <div class="w-32 h-2 rounded-full bg-ui-text/15 mt-1" />
          <div class="w-24 h-2 rounded-full bg-ui-text/10" />
        </div>
      </div>

      <!-- Caption & optional CTA -->
      <div class="text-center space-y-2">
        <p v-if="currentSlide.description" class="text-[12.5px] text-ui-text-secondary">
          {{ currentSlide.description }}
        </p>
        <button
          v-if="currentSlide.actionLabel && currentSlide.onAction"
          type="button"
          class="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-medium bg-ui-surface border border-ui-border text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer"
          @click.stop="currentSlide.onAction()"
        >
          {{ currentSlide.actionLabel }}
        </button>
      </div>
    </div>

    <!-- Pagination dots -->
    <div v-if="activeSlides.length > 1" class="flex items-center justify-center gap-2 pt-3 flex-none">
      <button
        v-for="(slide, index) in activeSlides"
        :key="slide.id"
        type="button"
        :aria-label="`Go to slide ${index + 1}`"
        class="w-1.5 h-1.5 rounded-full transition-all cursor-pointer"
        :class="index === activeIndex ? 'bg-ui-text scale-110' : 'bg-ui-text-disabled hover:bg-ui-text-muted'"
        @click="selectSlide(index)"
      />
    </div>
  </div>
</template>
