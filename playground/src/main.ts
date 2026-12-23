import { createPagekitEditor, type UiRenderFunctionContext } from '@pagekitjs/editor';
import CommonPropertiesPlugin from '@pagekitjs/plugin-common-properties';
import StaticBlocksRenderer from '@pagekitjs/plugin-static-blocks-renderer';
import CustomPanelPlugin from './custom-panel-plugin';
import { blockSchemas } from './blockSchemas';
import { blockRenderers } from './blockRenderers';

const editor = createPagekitEditor({
  el: '#app',
  blockSchemas,
  theme: 'light',
  showDirectEditToolbar: true,
  onSave: async ({ page }) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log('Page saved:', page);
  },
  devices: {
    presets: [
      { id: 'mobile', label: 'Mobile', width: 375, icon: 'mobile' },
      { id: 'tablet', label: 'Tablet', width: 768, icon: 'tablet' },
      { id: 'desktop', label: 'Desktop', width: 1024, icon: 'desktop' },
    ],
  },
  plugins: [
    CommonPropertiesPlugin,
    StaticBlocksRenderer({ blockRenderers, scripts: ['https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4'] }),
    CustomPanelPlugin,
  ],
  // Custom block label function to show block label from properties
  blockLabelFunction: (block: any) => {
    // For text blocks, show the content as label
    if (block.type === 'text' && block.properties?.content) {
      const content = String(block.properties.content);
      return content.length > 30 ? content.substring(0, 30) + '...' : content;
    }

    // For buttons, show the button text as label
    if (block.type === 'button' && block.properties?.text) {
      return String(block.properties.text);
    }

    // For images, show the alt text as label
    if (block.type === 'image' && block.properties?.alt) {
      return String(block.properties.alt);
    }

    // Return empty string to show only schema name
    return '';
  },
  initialPage: {
    blocks: {
      // Header region blocks
      'header-container': {
        id: 'header-container',
        type: 'container',
        properties: {
          direction: 'horizontal',
          gap: 32,
          padding: 16,
          backgroundColor: '#ffffff',
        },
        children: ['site-title', 'nav-home', 'nav-about', 'nav-contact'],
      },
      'site-title': {
        id: 'site-title',
        type: 'text',
        properties: {
          content: 'Pagekit',
          fontSize: 'xl',
          color: '#1f2937',
        },
        children: [],
      },
      'nav-home': {
        id: 'nav-home',
        type: 'button',
        properties: {
          text: 'Home',
          url: '#home',
          style: 'secondary',
          size: 'medium',
        },
        children: [],
      },
      'nav-about': {
        id: 'nav-about',
        type: 'button',
        properties: {
          text: 'About',
          url: '#about',
          style: 'secondary',
          size: 'medium',
        },
        children: [],
      },
      'nav-contact': {
        id: 'nav-contact',
        type: 'button',
        properties: {
          text: 'Contact',
          url: '#contact',
          style: 'secondary',
          size: 'medium',
        },
        children: [],
      },

      // Main region blocks
      'main-container': {
        id: 'main-container',
        type: 'container',
        properties: {
          direction: 'vertical',
          gap: 24,
          padding: 40,
          backgroundColor: '#f8f9fa',
        },
        children: ['hero-heading', 'welcome-text', 'responsive-hero-demo', 'grouped-demo-block', 'cta-button', 'content-section'],
      },
      'hero-heading': {
        id: 'hero-heading',
        type: 'heading',
        properties: {
          text: 'Hero heading',
          level: 'h1',
          color: '#2970FF',
          align: 'left',
          flexChild: { sizing: 'grow', grow: 1, shrink: 1 },
          boxAlign: { horizontal: 'left', vertical: 'top' },
          spacing: {
            margin: { top: 20, right: 20, bottom: 20, left: 20 },
            padding: { top: 0, right: 0, bottom: 0, left: 0 },
            unit: 'px',
          },
        },
        children: [],
      },
      'welcome-text': {
        id: 'welcome-text',
        type: 'text',
        properties: {
          content: 'Welcome to <b>Pagekit</b>! Edit this rich text, adjust spacing, or click <i>Hero heading</i> above to explore the new visual inspector controls.',
          fontSize: 'lg',
          color: '#1f2937',
          align: 'left',
          booleanField: true,
          rangeField: 80,
          spacing: {
            margin: { top: 0, right: 0, bottom: 12, left: 0 },
            padding: { top: 8, right: 12, bottom: 8, left: 12 },
            unit: 'px',
          },
        },
        children: [],
      },
      'responsive-hero-demo': {
        id: 'responsive-hero-demo',
        type: 'responsive-hero',
        properties: {
          title: 'Responsive Design Demo',
          fontSize: {
            _default: '3xl',
            tablet: '2xl',
            mobile: 'xl',
          },
          padding: {
            _default: 40,
            tablet: 30,
            mobile: 20,
          },
          textAlign: 'center',
          backgroundColor: '#3b82f6',
        },
        children: [],
      },
      'grouped-demo-block': {
        id: 'grouped-demo-block',
        type: 'grouped-text',
        properties: {
          // Content group properties
          content:
            'This block demonstrates property grouping! 🎉\n\nClick on this block to see how properties are organized into collapsible groups in the properties panel.',
          placeholder: 'Enter your message here...',

          // Styling group properties
          fontSize: 'lg',
          color: '#1f2937',
          backgroundColor: '#e0f2fe',

          // Layout group properties
          padding: 20,
          margin: 12,
          borderRadius: 8,

          // Advanced group properties
          customClass: 'demo-block',
          isHighlighted: true,

          // Ungrouped property (will appear in default "Properties" group)
          id: 'grouped-properties-demo',
        },
        children: [],
      },
      'cta-button': {
        id: 'cta-button',
        type: 'button',
        properties: {
          text: 'Get Started',
          url: 'https://example.com',
          style: 'primary',
          size: 'large',
        },
        children: [],
      },
      'content-section': {
        id: 'content-section',
        type: 'container',
        properties: {
          direction: 'horizontal',
          gap: 24,
          padding: 20,
          backgroundColor: '#ffffff',
        },
        children: ['description-text', 'feature-image'],
      },
      'description-text': {
        id: 'description-text',
        type: 'text',
        properties: {
          content:
            'Build amazing pages with our intuitive block-based editor. Drag, drop, and customize blocks to create beautiful layouts.',
          fontSize: 'md',
          color: '#6b7280',
        },
        children: [],
      },
      'feature-image': {
        id: 'feature-image',
        type: 'image',
        properties: {
          src: 'https://placehold.co/300x200/4f46e5/ffffff?text=Editor+Preview',
          alt: 'Editor preview',
          width: 300,
          height: 200,
        },
        children: [],
      },

      // Footer region blocks
      'footer-container': {
        id: 'footer-container',
        type: 'container',
        properties: {
          direction: 'horizontal',
          gap: 24,
          padding: 20,
          backgroundColor: '#1f2937',
        },
        children: ['copyright-text', 'social-twitter', 'social-github', 'social-linkedin'],
      },
      'copyright-text': {
        id: 'copyright-text',
        type: 'text',
        properties: {
          content: '© 2024 Pagekit. All rights reserved.',
          fontSize: 'sm',
          color: '#9ca3af',
        },
        children: [],
        static: true, // This block cannot be moved or removed
      },
      'social-twitter': {
        id: 'social-twitter',
        type: 'button',
        properties: {
          text: 'Twitter',
          url: 'https://twitter.com',
          style: 'secondary',
          size: 'small',
        },
        children: [],
        static: true,
      },
      'social-github': {
        id: 'social-github',
        type: 'button',
        properties: {
          text: 'GitHub',
          url: 'https://github.com',
          style: 'secondary',
          size: 'small',
        },
        children: [],
      },
      'social-linkedin': {
        id: 'social-linkedin',
        type: 'button',
        properties: {
          text: 'LinkedIn',
          url: 'https://linkedin.com',
          style: 'secondary',
          size: 'small',
        },
        children: [],
      },
    },
    regions: [
      {
        id: 'header',
        name: 'Header Section',
        blocks: ['header-container'],
      },
      {
        id: 'main',
        name: 'Template',
        blocks: ['main-container'],
      },
      {
        id: 'footer',
        name: 'Footer Section',
        blocks: ['footer-container'],
      },
    ],
  },
});

editor.engine.on('block:property:set', console.log);
editor.ui.registerSidebarPanel({
  title: 'Render Panel',
  render: ({ editor }: UiRenderFunctionContext) => {
    const div = document.createElement('div');
    div.style.height = '100%';
    div.style.padding = '16px';

    const title = document.createElement('h3');
    title.textContent = 'Framework-Agnostic Panel';
    title.style.fontSize = '18px';
    title.style.fontWeight = '500';
    title.style.marginBottom = '16px';

    const description = document.createElement('p');
    description.textContent = 'This panel is created using a pure render function without Vue.';
    description.style.color = '#6b7280';
    description.style.marginBottom = '16px';

    const button = document.createElement('button');
    button.textContent = 'Click Me';
    button.style.backgroundColor = '#3b82f6';
    button.style.color = 'white';
    button.style.padding = '8px 16px';
    button.style.borderRadius = '4px';
    button.style.border = 'none';
    button.style.cursor = 'pointer';
    button.onmouseover = () => (button.style.backgroundColor = '#2563eb');
    button.onmouseout = () => (button.style.backgroundColor = '#3b82f6');
    button.onclick = () => {
      // alert('Render function button clicked!');
      editor.ui.toast('Render function button clicked!');
    };

    div.appendChild(title);
    div.appendChild(description);
    div.appendChild(button);

    return div;
  },

  icon: () => {
    const icon = document.createElement('span');
    icon.textContent = '⚡';
    icon.style.fontSize = '16px';
    return icon;
  },

  order: 20,
});

// Register another sidebar panel
editor.ui.registerSidebarPanel({
  title: 'Info Panel',
  render: ({ editor }: UiRenderFunctionContext) => {
    const div = document.createElement('div');
    div.style.height = '100%';
    div.style.padding = '16px';
    // div.style.backgroundColor = '#f9fafb';

    const title = document.createElement('h3');
    title.textContent = 'Page Information';
    title.style.fontSize = '18px';
    title.style.fontWeight = '600';
    title.style.marginBottom = '16px';
    // title.style.color = '#111827';

    const info = document.createElement('div');
    info.style.display = 'flex';
    info.style.flexDirection = 'column';
    info.style.gap = '12px';

    const createInfoItem = (label: string, value: string) => {
      const item = document.createElement('div');
      item.style.padding = '12px';
      item.style.backgroundColor = 'white';
      item.style.borderRadius = '6px';
      item.style.border = '1px solid #e5e7eb';

      const labelEl = document.createElement('div');
      labelEl.textContent = label;
      labelEl.style.fontSize = '12px';
      labelEl.style.color = '#6b7280';
      labelEl.style.marginBottom = '4px';

      const valueEl = document.createElement('div');
      valueEl.textContent = value;
      valueEl.style.fontSize = '14px';
      valueEl.style.fontWeight = '500';
      valueEl.style.color = '#111827';

      item.appendChild(labelEl);
      item.appendChild(valueEl);
      return item;
    };

    const page = editor.engine.getPage();
    const blockCount = Object.keys(page.blocks).length;
    const regionCount = page.regions.length;

    info.appendChild(createInfoItem('Total Blocks', blockCount.toString()));
    info.appendChild(createInfoItem('Regions', regionCount.toString()));

    div.appendChild(title);
    div.appendChild(info);

    return div;
  },

  icon: () => {
    const icon = document.createElement('span');
    icon.textContent = 'ℹ️';
    icon.style.fontSize = '16px';
    return icon;
  },

  order: 30,
});

editor.engine.on('block:property:set', console.log);

editor.ui.setAlignPropertiesPanel('right');
editor.ui.setBlocksDisplayMode('popover');

// Update the built-in back button action without replacing its component
editor.ui.updateHeaderAction('back-button', {
  onClick: (_event, { editor }) => {
    if (editor.ui.state.isDirty) {
      const confirmed = window.confirm('You have unsaved changes. Leave the editor?');
      if (!confirmed) return;
    }

    editor.ui.toast({
      title: 'Back button clicked',
      description: 'Host app exit handler ran without replacing BackButton.vue.',
      type: 'info',
    });
  },
});

// Register a 6xl modal example
editor.ui.registerModal({
  id: 'demo-6xl-modal',
  title: '6XL Modal Example',
  size: '6xl',
  render: ({ editor }: UiRenderFunctionContext) => {
    const wrapper = document.createElement('div');
    wrapper.style.padding = '20px';
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '16px';

    const description = document.createElement('p');
    description.textContent =
      'This modal uses size: "6xl" (max-w-6xl) and renders a wide layout directly inside the editor overlay.';
    description.style.fontSize = '14px';
    description.style.opacity = '0.8';

    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
    grid.style.gap = '12px';

    const page = editor.engine.getPage();
    const cards = [
      { label: 'Total Blocks', value: String(Object.keys(page.blocks).length) },
      { label: 'Regions', value: String(page.regions.length) },
      { label: 'Theme', value: editor.ui.state.theme },
    ];

    for (const card of cards) {
      const el = document.createElement('div');
      el.style.padding = '16px';
      el.style.borderRadius = '8px';
      el.style.border = '1px solid var(--editor-ui-color-border)';
      el.style.backgroundColor = 'var(--editor-ui-color-surface-hover)';

      const label = document.createElement('div');
      label.textContent = card.label;
      label.style.fontSize = '12px';
      label.style.opacity = '0.7';

      const value = document.createElement('div');
      value.textContent = card.value;
      value.style.fontSize = '22px';
      value.style.fontWeight = '600';
      value.style.marginTop = '4px';

      el.append(label, value);
      grid.appendChild(el);
    }

    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(page, null, 2);
    pre.style.padding = '12px';
    pre.style.borderRadius = '8px';
    pre.style.border = '1px solid var(--editor-ui-color-border)';
    pre.style.backgroundColor = 'var(--editor-ui-color-surface-hover)';
    pre.style.fontSize = '12px';
    pre.style.maxHeight = '320px';
    pre.style.overflow = 'auto';

    wrapper.append(description, grid, pre);
    return wrapper;
  },
});

editor.ui.registerHeaderAction({
  id: 'open-6xl-modal',
  slot: 'right',
  order: -50,
  button: {
    text: '6XL Modal',
    variant: 'secondary',
    size: 'sm',
    onClick: (_event, { editor }) => {
      editor.ui.openModal('demo-6xl-modal');
    },
  },
});
