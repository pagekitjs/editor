import type { ComposeEditorPlugin } from '@composely/editor';

/**
 * Example plugin demonstrating the Direct Edit and Context Menu features.
 *
 * This plugin registers:
 * - Direct editable properties for text, heading, and button blocks
 * - Custom context menu provider with additional actions
 *
 * @see /docs/REAL_TIME_EDITING.md for comprehensive documentation
 */
const DirectEditPlugin: ComposeEditorPlugin = ({ editor }) => {
  // ============================================================
  // DIRECT EDIT REGISTRATION
  // ============================================================

  // Register the 'content' property of 'text' blocks as directly editable
  // Users can double-click on text blocks in the preview to edit them
  editor.directEdit.registerTextProperty('text', 'content', {
    multiline: true, // Allow multi-line editing
    placeholder: 'Enter text...',
  });

  // Register the 'text' property of 'heading' blocks
  // The selector targets the actual heading element within the block
  editor.directEdit.registerEditable({
    blockType: 'heading',
    propertyId: 'text',
    config: {
      selector: 'h1, h2, h3, h4, h5, h6', // Target heading elements
      multiline: false, // Single line for headings
      placeholder: 'Enter heading...',
    },
  });

  // Register button text editing
  editor.directEdit.registerEditable({
    blockType: 'button',
    propertyId: 'text',
    config: {
      selector: 'a, button', // Target the button/anchor element
      multiline: false,
      placeholder: 'Button text',
    },
  });

  // Register link card title editing
  editor.directEdit.registerTextProperty('link-card', 'title', {
    selector: '.link-card-title, h3',
    multiline: false,
    placeholder: 'Card title',
  });

  // ============================================================
  // CONTEXT MENU PROVIDER
  // ============================================================

  // Register a custom context menu provider
  // This adds additional actions to the right-click menu
  editor.contextMenu.registerProvider({
    id: 'direct-edit-plugin',
    getItems: (context) => {
      const items = [];

      // Add a "Quick Edit" action for blocks that support direct editing
      const editables = editor.directEdit.getEditablesForBlockType(context.blockType);
      if (editables.length > 0) {
        items.push({
          id: 'quick-edit-info',
          label: '💡 Double-click to edit text',
          disabled: true, // Informational item
        });

        items.push({
          id: 'sep-direct-edit',
          label: '',
          separator: true,
        });
      }

      // Add a "Log Block Data" action for debugging
      items.push({
        id: 'log-block-data',
        label: 'Log Block Data',
        icon: '📋',
        action: () => {
          const block = editor.engine.getBlockById(context.blockId);
          console.group(`Block: ${context.blockId}`);
          console.log('Type:', context.blockType);
          console.log('Data:', block);
          console.groupEnd();
          editor.ui.toast({
            title: 'Block data logged to console',
            type: 'info',
          });
        },
      });

      // Add "Reset to Default" for text-like blocks
      if (['text', 'heading', 'button'].includes(context.blockType)) {
        items.push({
          id: 'reset-text',
          label: 'Reset Text to Default',
          action: () => {
            const schema = editor.engine.getBlockSchema(context.blockType);
            if (schema) {
              const textProp = schema.properties.find(
                (p) => p.id === 'text' || p.id === 'content'
              );
              if (textProp?.default) {
                editor.engine.setBlockProperty(
                  context.blockId,
                  textProp.id,
                  textProp.default
                );
                editor.ui.toast({
                  title: 'Text reset to default',
                  type: 'success',
                });
              }
            }
          },
        });
      }

      return items;
    },
  });

  // ============================================================
  // EVENT LISTENERS (for demonstration/debugging)
  // ============================================================

  // Listen for direct edit events
  editor.events.on('direct-edit:start', (data: any) => {
    console.log('Direct edit started:', data);
  });

  editor.events.on('direct-edit:change', (data: any) => {
    console.log('Direct edit change:', data.value);
  });

  editor.events.on('direct-edit:end', (data: any) => {
    console.log('Direct edit ended:', data.cancelled ? '(cancelled)' : '(saved)');
  });

  // Listen for context menu events
  editor.events.on('context-menu:open', (data: any) => {
    console.log('Context menu opened for block:', data.blockId);
  });

  editor.events.on('context-menu:select', (data: any) => {
    console.log('Context menu item selected:', data.itemId);
  });
};

export default DirectEditPlugin;
