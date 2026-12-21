<script setup lang="ts">
import Tooltip from '../Tooltip.vue';

defineOptions({ inheritAttrs: false });

type Variant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'plain'
  | 'tertiary'
  | 'critical'
  | 'destructive'
  | 'accent'
  | 'none'
  | 'subtle';
type Size = 'sm' | 'md' | 'lg' | 'full';
type Rounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

const props = withDefaults(
  defineProps<{
    variant?: Variant;
    size?: Size;
    rounded?: Rounded;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    fullWidth?: boolean;
    square?: boolean;
    loading?: boolean;
    active?: boolean;
    tooltip?: string;
    shortcut?: string;
    tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right';
  }>(),
  {
    variant: 'secondary',
    size: 'md',
    rounded: 'md',
    type: 'button',
    disabled: false,
    fullWidth: false,
    square: false,
    loading: false,
    active: false,
    tooltipPlacement: 'bottom',
  }
);

const resolvedVariant = computed(() => {
  switch (props.variant) {
    case 'default':
      return 'secondary';
    case 'none':
      return 'plain';
    case 'subtle':
      return 'plain';
    case 'accent':
      return 'primary';
    case 'destructive':
      return 'critical';
    default:
      return props.variant;
  }
});

const isActive = computed(() => props.active || props.variant === 'subtle');
const isDisabled = computed(() => props.disabled || props.loading);

const buttonClasses = computed(() => [
  'Editor-UI-button',
  `Editor-UI-button--${resolvedVariant.value}`,
  `Editor-UI-button--${props.size}`,
  props.square && 'Editor-UI-button--icon',
  isActive.value && 'Editor-UI-button--active',
  props.fullWidth && 'Editor-UI-button--full-width',
  props.rounded === 'full' && 'Editor-UI-button--rounded-full',
  props.rounded === 'none' && 'Editor-UI-button--rounded-none',
]);
</script>

<template>
  <Tooltip v-if="tooltip" :title="tooltip" :shortcut="shortcut" :placement="tooltipPlacement">
    <button
      v-bind="$attrs"
      :class="buttonClasses"
      :type="type"
      :disabled="isDisabled"
      :aria-pressed="isActive || undefined"
    >
      <svg
        v-if="loading"
        class="animate-spin h-4 w-4 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span class="inline-flex items-center justify-center gap-1.5" :class="{ invisible: loading }">
        <slot />
      </span>
    </button>
  </Tooltip>

  <button
    v-else
    v-bind="$attrs"
    :class="buttonClasses"
    :type="type"
    :disabled="isDisabled"
    :aria-pressed="isActive || undefined"
  >
    <svg
      v-if="loading"
      class="animate-spin h-4 w-4 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
    <span class="inline-flex items-center justify-center gap-1.5" :class="{ invisible: loading }">
      <slot />
    </span>
  </button>
</template>
