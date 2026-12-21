<script setup lang="ts">
interface Props {
  zoomScale?: number;
}

const props = withDefaults(defineProps<Props>(), {
  zoomScale: 1,
});

const { t } = useI18n();
const { activeEdit, isToolbarVisible, execCommand, cancelEdit } = useDirectEdit();
const { iframeRect } = useInspector();

const linkInputOpen = ref(false);
const linkUrl = ref('');
const linkInputRef = ref<HTMLInputElement>();

const toolbarStyle = computed(() => {
  const edit = activeEdit.value;
  if (!edit || !iframeRect.value) {
    return {};
  }

  const scale = props.zoomScale || 1;
  const left = Math.max(8, iframeRect.value.left + edit.rect.left * scale);
  const topCandidate = iframeRect.value.top + edit.rect.top * scale - 44;
  const finalTop = topCandidate < 8 ? iframeRect.value.top + edit.rect.bottom * scale + 8 : topCandidate;

  return {
    position: 'fixed' as const,
    left: `${left}px`,
    top: `${finalTop}px`,
    zIndex: 9999,
  };
});

watch(activeEdit, () => {
  linkInputOpen.value = false;
  linkUrl.value = '';
});

function openLinkInput() {
  linkInputOpen.value = true;
  nextTick(() => linkInputRef.value?.focus());
}

function applyLink() {
  if (linkUrl.value.trim()) {
    execCommand('link', linkUrl.value.trim());
  }
  linkInputOpen.value = false;
  linkUrl.value = '';
}
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-100 ease-out"
    enter-from-class="opacity-0 -translate-y-1"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition-all duration-75 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-1"
  >
    <div v-if="isToolbarVisible" class="Editor-UI-popover flex items-center gap-1 px-2 py-1" :style="toolbarStyle">
      <template v-if="!linkInputOpen">
        <UiButton variant="plain" size="sm" square tooltip="Bold" @mousedown.prevent="execCommand('bold')">
          <span class="font-bold text-xs">B</span>
        </UiButton>

        <UiButton variant="plain" size="sm" square tooltip="Italic" @mousedown.prevent="execCommand('italic')">
          <span class="italic text-xs font-serif">I</span>
        </UiButton>

        <UiButton variant="plain" size="sm" square tooltip="Underline" @mousedown.prevent="execCommand('underline')">
          <span class="underline text-xs">U</span>
        </UiButton>

        <span class="w-px h-4 bg-ui-border mx-0.5" />

        <UiButton variant="plain" size="sm" square tooltip="Add link" @mousedown.prevent="openLinkInput">
          <span class="text-xs">🔗</span>
        </UiButton>

        <UiButton variant="plain" size="sm" square tooltip="Clear formatting" @mousedown.prevent="execCommand('clear')">
          <span class="text-xs line-through">T</span>
        </UiButton>

        <span class="w-px h-4 bg-ui-border mx-0.5" />

        <UiButton variant="plain" size="sm" square :tooltip="t('common.cancel')" @mousedown.prevent="cancelEdit">
          <icon-x-mark class="w-3.5 h-3.5" />
        </UiButton>
      </template>

      <form v-else class="flex items-center gap-1" @submit.prevent="applyLink">
        <input
          ref="linkInputRef"
          v-model="linkUrl"
          type="url"
          placeholder="https://..."
          class="text-xs px-2 py-1 rounded border border-ui-border bg-ui-surface text-ui-text outline-none w-44"
          @keydown.escape.prevent="linkInputOpen = false"
        />
        <UiButton type="submit" variant="primary" size="sm">Apply</UiButton>
        <UiButton type="button" variant="plain" size="sm" square @click="linkInputOpen = false">
          <icon-x-mark class="w-3.5 h-3.5" />
        </UiButton>
      </form>
    </div>
  </Transition>
</template>
