<script setup lang="ts">
import UndoButton from './UndoButton.vue';
import RedoButton from './RedoButton.vue';
</script>

<template>
  <UiButtonGroup variant="pill" label="History">
    <UndoButton />
    <RedoButton />
  </UiButtonGroup>
</template>
