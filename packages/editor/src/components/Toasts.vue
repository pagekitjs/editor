<script setup lang="ts">
import { ref, computed } from 'vue';
import { Toast, Toaster } from '@ark-ui/vue/toast';

// Types
interface ToastProps {
  title?: string;
  description?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number; // Duration in milliseconds
}

// Props
const props = defineProps<ToastProps>();

// State
const expanded = ref(false);
const isPaused = ref(false);

// Composables
const { t } = useI18n();
const { toaster, toastSettings } = useUI();

// Computed properties
// const colorScheme = computed(() => toastSettings.colorScheme || 'light');
const isDarkMode = computed(() => toastSettings.colorScheme === 'dark');

// Toast styling based on type and color scheme
const toastBaseClasses = computed(() => {
  const base = 'rounded-2xl border shadow-lg ring-1 transition-all duration-300 ease-in-out overflow-hidden relative';
  const sizing = expanded.value ? 'min-w-72 max-w-xl p-4' : 'min-w-72 max-w-lg p-3';
  const spacing = 'gap-3';
  const mode = isDarkMode.value
    ? 'bg-gray-900 border-gray-700 ring-gray-800'
    : 'bg-white border-gray-200 ring-gray-100';

  return `${base} ${sizing} ${spacing} ${mode}`;
});

const toastTypeClasses = computed(() => {
  const type = props.type || 'info';
  const modePrefix = isDarkMode.value ? 'dark:' : '';

  const typeMap = {
    success: `${modePrefix}border-green-500/50 ${modePrefix}text-green-400`,
    error: `${modePrefix}border-red-500/50 ${modePrefix}text-red-400`,
    warning: `${modePrefix}border-amber-500/50 ${modePrefix}text-amber-400`,
    info: `${modePrefix}border-blue-500/50 ${modePrefix}text-blue-400`,
  };

  return `${isDarkMode.value ? '' : 'border-l-4'} ${typeMap[type]}`;
});

const textColorClasses = computed(() => {
  return isDarkMode.value ? 'text-white' : 'text-gray-900';
});

const descriptionTextClasses = computed(() => {
  return isDarkMode.value ? 'text-gray-300' : 'text-gray-600';
});

const progressBarColorClasses = computed(() => {
  const type = props.type || 'info';
  const colorMap = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-amber-500',
    info: 'bg-blue-500',
  };
  return colorMap[type];
});

const actionButtonClasses = computed(() => {
  const base =
    'inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
  const mode = props.type
    ? 'focus:ring-gray-500 focus:ring-offset-gray-900'
    : 'focus:ring-gray-500 focus:ring-offset-white';

  const type = props.type || 'info';
  const typeMap = {
    success: isDarkMode.value
      ? 'text-green-400 hover:bg-green-900/20 border border-green-500/30'
      : 'text-green-700 hover:bg-green-50 border border-green-300',
    error: isDarkMode.value
      ? 'text-red-400 hover:bg-red-900/20 border border-red-500/30'
      : 'text-red-700 hover:bg-red-50 border border-red-300',
    warning: isDarkMode.value
      ? 'text-amber-400 hover:bg-amber-900/20 border border-amber-500/30'
      : 'text-amber-700 hover:bg-amber-50 border border-amber-300',
    info: isDarkMode.value
      ? 'text-blue-400 hover:bg-blue-900/20 border border-blue-500/30'
      : 'text-blue-700 hover:bg-blue-50 border border-blue-300',
  };

  return `${base} ${mode} ${typeMap[type]}`;
});

// Progress animation
const progressStyle = computed(() => {
  const duration = props.duration || 8000; // Default 5 seconds
  return {
    animationDuration: `${duration}ms`,
    animationPlayState: isPaused.value ? 'paused' : 'running',
  };
});

// Event handlers
const toggleExpand = () => {
  expanded.value = !expanded.value;
  // Pause timer when expanded
  if (expanded.value) {
    isPaused.value = true;
  }
};

const handleMouseEnter = () => {
  if (!expanded.value) {
    isPaused.value = true;
  }
};

const handleMouseLeave = () => {
  if (!expanded.value) {
    isPaused.value = false;
  }
};

const handleActionClick = () => {
  if (props.action?.onClick) {
    props.action.onClick();
  }
};
</script>

<template>
  <Toaster :toaster="toaster" v-slot="toast">
    <Toast.Root
      :class="[toastBaseClasses, toastTypeClasses, textColorClasses]"
      class="pointer-events-auto relative"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <!-- Header Row: Title + Actions -->
      <div class="flex items-center justify-between gap-3">
        <!-- Title -->
        <Toast.Title class="text-sm font-semibold flex-1 min-w-0 truncate">
          {{ toast.title }}
        </Toast.Title>

        <!-- Action Buttons -->
        <div class="flex items-center gap-1.5 shrink-0">
          <!-- Expand/Collapse Button -->
          <button
            v-if="props.description || toast.description"
            @click.stop="toggleExpand"
            class="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-neutral-900 dark:hover:bg-gray-800 focus:outline-none focus:ring-0 focus:ring-none"
            :aria-expanded="expanded"
            :aria-label="expanded ? 'Collapse' : 'Expand'"
          >
            <svg
              class="h-4 w-4 transition-transform duration-200"
              :class="{ 'rotate-180': expanded }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <!-- Close Button -->
          <Toast.CloseTrigger
            class="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-neutral-700 dark:hover:bg-gray-800 focus:outline-none"
          >
            <icon-x-mark class="h-4 w-4" />
            <span class="sr-only">{{ t('common.close') }}</span>
          </Toast.CloseTrigger>
        </div>
      </div>

      <!-- Description (Expandable) -->
      <Transition name="slide-down">
        <div v-show="expanded" class="mt-2">
          <Toast.Description :class="['text-sm', descriptionTextClasses]">
            {{ props.description || toast.description }}
          </Toast.Description>

          <!-- Actions -->
          <div v-if="props.action || toast.action" class="mt-3 flex gap-2">
            <button @click.stop="handleActionClick" :class="actionButtonClasses">
              {{ props.action?.label || toast.action?.label }}
            </button>
          </div>
        </div>
      </Transition>

      <!-- Timer Progress Bar -->
      <div class="absolute bottom-0 left-0 h-0.5 w-full overflow-hidden" :class="{ 'opacity-0': isPaused }">
        <div class="h-full progress-bar" :class="progressBarColorClasses" :style="progressStyle" />
      </div>
    </Toast.Root>
  </Toaster>
</template>

<style scoped>
/* Progress bar animation */
.progress-bar {
  animation-name: progress;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  width: 100%;
  transform-origin: left;
}

@keyframes progress {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

/* Smooth expand/collapse transition */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease-in-out;
  max-height: 200px;
  overflow: hidden;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
}
</style>
