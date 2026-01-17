<script setup lang="ts">
import { CRAFTILE_EDITOR_SYMBOL } from '../constants';
import type { ComposeEditor } from '../editor';

interface Props {
  renderFn: ((context?: { editor: ComposeEditor }) => HTMLElement) | (() => HTMLElement);
}

const editor = inject<ComposeEditor>(CRAFTILE_EDITOR_SYMBOL)!;
const props = defineProps<Props>();

const containerRef = ref<HTMLElement>();

const renderContent = () => {
  if (!containerRef.value || !props.renderFn) {
    return;
  }

  containerRef.value.innerHTML = '';

  const element = props.renderFn({ editor });

  containerRef.value.appendChild(element);
};

onMounted(() => {
  renderContent();
});

watch(
  () => props.renderFn,
  () => {
    renderContent();
  }
);
</script>

<template>
  <div ref="containerRef" />
</template>
