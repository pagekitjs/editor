<script setup lang="ts">
import type { AccessibilityIssue } from '@pagekitjs/types';

const { sendMessage, onMessage, onReady } = usePreview();
const { selectBlock } = useSelectedBlock();
const { expandAncestors } = useLayersPanel();

const issues = ref<AccessibilityIssue[]>([]);
const isScanning = ref(false);
const hasScanned = ref(false);

const errorCount = computed(() => issues.value.filter((i) => i.severity === 'error').length);
const warningCount = computed(() => issues.value.filter((i) => i.severity === 'warning').length);

function runScan() {
  isScanning.value = true;
  sendMessage('pagekit.preview.a11y-scan');
}

function jumpToBlock(blockId: string) {
  expandAncestors(blockId);
  selectBlock(blockId);
}

onReady(() => {
  onMessage('pagekit.preview.a11y-report', (payload) => {
    issues.value = payload?.issues || [];
    isScanning.value = false;
    hasScanned.value = true;
  });
});
</script>

<template>
  <div class="h-full flex flex-col overflow-hidden">
    <div class="Editor-UI-panel__header flex items-center justify-between">
      <h2 class="Editor-UI-panel__title">Accessibility</h2>
      <UiButton variant="secondary" size="sm" :loading="isScanning" @click="runScan">
        {{ hasScanned ? 'Rescan' : 'Scan' }}
      </UiButton>
    </div>

    <div class="Editor-UI-panel__body p-3 space-y-3">
      <div v-if="!hasScanned" class="text-xs text-ui-text-secondary text-center py-8 px-2">
        Run a scan to check for missing alt text, heading skips, empty controls, and low contrast.
      </div>

      <template v-else>
        <div class="flex items-center gap-2 text-xs">
          <span
            class="px-2 py-0.5 rounded-full font-medium"
            :class="
              errorCount > 0 ? 'bg-ui-critical/15 text-ui-critical' : 'bg-ui-surface-hover text-ui-text-secondary'
            "
          >
            {{ errorCount }} error{{ errorCount === 1 ? '' : 's' }}
          </span>
          <span
            class="px-2 py-0.5 rounded-full font-medium"
            :class="warningCount > 0 ? 'bg-amber-500/15 text-amber-600' : 'bg-ui-surface-hover text-ui-text-secondary'"
          >
            {{ warningCount }} warning{{ warningCount === 1 ? '' : 's' }}
          </span>
        </div>

        <div v-if="issues.length === 0" class="text-xs text-ui-text-secondary text-center py-6">
          No accessibility issues found.
        </div>

        <ul v-else class="space-y-1.5">
          <li v-for="issue in issues" :key="issue.id">
            <button
              type="button"
              class="w-full text-left p-2 rounded-md border border-ui-border hover:bg-ui-surface-hover transition-colors cursor-pointer"
              @click="jumpToBlock(issue.blockId)"
            >
              <div class="flex items-center gap-1.5 mb-0.5">
                <span
                  class="w-1.5 h-1.5 rounded-full shrink-0"
                  :class="issue.severity === 'error' ? 'bg-ui-critical' : 'bg-amber-500'"
                />
                <span class="text-[11px] font-medium text-ui-text">{{ issue.message }}</span>
              </div>
              <div v-if="issue.snippet" class="text-[10px] text-ui-text-secondary truncate pl-3">
                {{ issue.snippet }}
              </div>
            </button>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>
