<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { PropertyField } from '@pagekitjs/types';

interface TextareaField extends PropertyField {
  variant?: 'richtext' | 'plain';
  rows?: number;
}

interface Props {
  field: TextareaField;
}

const props = defineProps<Props>();
const value = defineModel<string>();

const isPlain = computed(() => props.field.variant === 'plain');
const editorRef = ref<HTMLDivElement | null>(null);
const isFocused = ref(false);
const showLinkInput = ref(false);
const linkUrl = ref('');
const savedRange = ref<Range | null>(null);

const activeFormats = ref({
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  insertUnorderedList: false,
  insertOrderedList: false,
});

const isEmpty = computed(() => {
  const html = value.value || '';
  const stripped = html
    .replace(/<br\s*\/?>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
  return stripped.length === 0;
});

const minHeightStyle = computed(() => {
  const rows = props.field.rows || 4;
  return { minHeight: `${Math.max(76, rows * 22)}px` };
});

function syncFromModel(html: string | undefined) {
  const el = editorRef.value;
  if (!el) return;
  const next = html ?? '';
  if (el.innerHTML !== next) {
    el.innerHTML = next;
  }
}

function updateActiveFormats() {
  if (typeof document === 'undefined' || !isFocused.value) return;
  try {
    activeFormats.value = {
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strikeThrough: document.queryCommandState('strikeThrough'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
    };
  } catch {
    // Ignore in environments without queryCommandState
  }
}

function handleInput() {
  const el = editorRef.value;
  if (!el) return;
  const html = el.innerHTML;
  const cleaned = html === '<br>' || html === '<div><br></div>' ? '' : html;
  value.value = cleaned;
  updateActiveFormats();
}

function exec(command: string, commandValue?: string) {
  const el = editorRef.value;
  if (!el) return;
  el.focus();
  document.execCommand(command, false, commandValue);
  handleInput();
}

function openLinkBar() {
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0) {
    savedRange.value = selection.getRangeAt(0).cloneRange();
  }
  linkUrl.value = 'https://';
  showLinkInput.value = true;
}

function applyLink() {
  const url = linkUrl.value.trim();
  showLinkInput.value = false;
  if (!url || url === 'https://') return;

  const el = editorRef.value;
  if (!el) return;
  el.focus();

  if (savedRange.value) {
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange.value);
    savedRange.value = null;
  }

  document.execCommand('createLink', false, url);
  handleInput();
}

function cancelLink() {
  showLinkInput.value = false;
  savedRange.value = null;
  editorRef.value?.focus();
}

function handleSelectionChange() {
  if (isFocused.value) {
    updateActiveFormats();
  }
}

watch(
  () => value.value,
  (next) => {
    syncFromModel(next);
  }
);

onMounted(() => {
  syncFromModel(value.value);
  document.addEventListener('selectionchange', handleSelectionChange);
});

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', handleSelectionChange);
});
</script>

<template>
  <!-- Plain textarea fallback -->
  <div v-if="isPlain" class="flex flex-col gap-1.5">
    <label
      v-if="field.label || field.id"
      class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]"
    >
      {{ field.label || field.id }}
    </label>
    <textarea
      v-model="value"
      :rows="field.rows || 3"
      :placeholder="field.placeholder"
      class="w-full px-2.5 py-2 text-[12.5px] leading-relaxed text-ui-text placeholder:text-ui-text-disabled bg-ui-surface border border-ui-border rounded-md transition-colors hover:border-ui-border-strong focus:outline-none focus:border-ui-focus focus:ring-1 focus:ring-ui-focus/30 resize-y"
    />
  </div>

  <!-- Mini Rich-Text Editor -->
  <div v-else class="flex flex-col gap-1.5">
    <label
      v-if="field.label || field.id"
      class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]"
    >
      {{ field.label || field.id }}
    </label>

    <div
      class="rounded-md bg-ui-surface border border-ui-border overflow-hidden transition-colors hover:border-ui-border-strong"
      :class="{ 'border-ui-interactive ring-1 ring-accent/35': isFocused }"
    >
      <!-- Toolbar -->
      <div class="flex items-center flex-wrap gap-0.5 px-1.5 py-1 bg-ui-surface-muted border-b border-ui-border">
        <button
          type="button"
          title="Bold (Ctrl+B)"
          :data-state="activeFormats.bold ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-[12px] font-bold text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('bold')"
        >
          B
        </button>

        <button
          type="button"
          title="Italic (Ctrl+I)"
          :data-state="activeFormats.italic ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-[12px] italic font-serif text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('italic')"
        >
          I
        </button>

        <button
          type="button"
          title="Underline (Ctrl+U)"
          :data-state="activeFormats.underline ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-[12px] underline text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('underline')"
        >
          U
        </button>

        <button
          type="button"
          title="Strikethrough"
          :data-state="activeFormats.strikeThrough ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-[12px] line-through text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('strikeThrough')"
        >
          S
        </button>

        <span class="w-px h-3.5 bg-ui-surface-active mx-1" />

        <button
          type="button"
          title="Bullet List"
          :data-state="activeFormats.insertUnorderedList ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('insertUnorderedList')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <circle cx="3" cy="4.5" r="0.8" fill="currentColor" stroke="none" />
            <circle cx="3" cy="8" r="0.8" fill="currentColor" stroke="none" />
            <circle cx="3" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
            <path d="M6 4.5H13.5M6 8H13.5M6 11.5H13.5" />
          </svg>
        </button>

        <button
          type="button"
          title="Numbered List"
          :data-state="activeFormats.insertOrderedList ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="exec('insertOrderedList')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <path d="M2.5 4H3.5V6M2.3 9.5H3.7L2.3 11.5H3.7" stroke-width="1.2" />
            <path d="M6.5 4.5H13.5M6.5 8H13.5M6.5 11.5H13.5" />
          </svg>
        </button>

        <span class="w-px h-3.5 bg-ui-surface-active mx-1" />

        <button
          type="button"
          title="Insert Link"
          :data-state="showLinkInput ? 'checked' : 'unchecked'"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @mousedown.prevent="openLinkBar"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M6.5 9.5L9.5 6.5" />
            <path d="M7 11.5L5.8 12.7C4.8 13.7 3.2 13.7 2.3 12.7C1.4 11.8 1.4 10.2 2.3 9.3L3.5 8.1" />
            <path d="M9 4.5L10.2 3.3C11.1 2.4 12.7 2.4 13.6 3.3C14.5 4.2 14.5 5.8 13.6 6.7L12.4 7.9" />
          </svg>
        </button>

        <button
          type="button"
          title="Clear Formatting"
          class="w-6 h-6 flex items-center justify-center rounded-sm text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer ml-auto"
          @mousedown.prevent="exec('removeFormat')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <path d="M3 4H12M7.5 4L5.5 12M10.5 9.5L13.5 12.5M13.5 9.5L10.5 12.5" />
          </svg>
        </button>
      </div>

      <!-- Inline Link Input Bar -->
      <div
        v-if="showLinkInput"
        class="flex items-center gap-1.5 px-2 py-1.5 bg-ui-surface-muted border-b border-ui-border"
      >
        <input
          v-model="linkUrl"
          type="url"
          placeholder="https://example.com"
          class="flex-1 h-6 px-2 rounded bg-ui-surface border border-ui-border text-[11.5px] text-ui-text placeholder:text-ui-text-disabled focus:outline-none focus:border-ui-focus"
          @keydown.enter.prevent="applyLink"
          @keydown.escape.prevent="cancelLink"
        />
        <button
          type="button"
          class="h-6 px-2 rounded bg-ui-primary text-ui-primary-text text-[11px] font-semibold hover:opacity-90 cursor-pointer"
          @click="applyLink"
        >
          Apply
        </button>
        <button
          type="button"
          class="h-6 px-1.5 rounded text-[11px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover cursor-pointer"
          @click="cancelLink"
        >
          ✕
        </button>
      </div>

      <!-- Editable Surface -->
      <div class="relative">
        <div
          v-if="isEmpty && field.placeholder"
          class="absolute top-2 left-2.5 right-2.5 text-[12.5px] text-ui-text-disabled pointer-events-none select-none"
        >
          {{ field.placeholder }}
        </div>
        <div
          ref="editorRef"
          contenteditable="true"
          :style="minHeightStyle"
          class="px-2.5 py-2 text-[12.5px] leading-relaxed text-ui-text focus:outline-none max-h-48 overflow-y-auto [&_a]:text-ui-interactive [&_a]:underline [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_b]:font-semibold [&_strong]:font-semibold"
          @input="handleInput"
          @focus="
            isFocused = true;
            updateActiveFormats();
          "
          @blur="isFocused = false"
          @keyup="updateActiveFormats"
          @mouseup="updateActiveFormats"
        />
      </div>
    </div>
  </div>
</template>
