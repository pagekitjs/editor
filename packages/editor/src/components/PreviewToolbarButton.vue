<script setup lang="ts">
interface Props {
  disabled?: boolean;
  title?: string;
  variant?: 'default' | 'danger';
}

withDefaults(defineProps<Props>(), {
  disabled: false,
  variant: 'default',
});

defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :title="title"
    class="w-6 h-6 flex items-center justify-center rounded-full cursor-pointer transition-colors disabled:opacity-40 disabled:pointer-events-none [&>svg]:w-3.5 [&>svg]:h-3.5"
    :class="
      variant === 'danger'
        ? 'text-ui-icon hover:bg-ui-critical/10 hover:text-ui-critical'
        : 'text-ui-icon hover:bg-ui-surface-hover hover:text-ui-text'
    "
    @click.stop="$emit('click', $event)"
  >
    <slot />
  </button>
</template>
