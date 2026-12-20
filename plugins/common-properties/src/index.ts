import type { ComposeEditorPlugin } from '@pagekitjs/editor';
import Text from './fields/Text.vue';
import Textarea from './fields/Textarea.vue';
import Boolean from './fields/Boolean.vue';
import Select from './fields/Select.vue';
import Radio from './fields/Radio.vue';
import Range from './fields/Range.vue';
import Color from './fields/Color.vue';
import Number from './fields/Number.vue';
import Flex from './fields/Flex.vue';
import Align from './fields/Align.vue';
import Layout from './fields/Layout.vue';
import Spacing from './fields/Spacing.vue';
import './style.css';

const CommonPropertiesPlugin: ComposeEditorPlugin = ({ editor }) => {
  const fields = {
    text: Text,
    textarea: Textarea,
    boolean: Boolean,
    select: Select,
    radio: Radio,
    range: Range,
    color: Color,
    number: Number,
    flex: Flex,
    align: Align,
    layout: Layout,
    spacing: Spacing,
  };

  for (const [type, render] of Object.entries(fields)) {
    editor.ui.registerPropertyField({ type, render });
  }
};

export default CommonPropertiesPlugin;

// Export individual field components
export { Text, Textarea, Boolean, Select, Radio, Range, Color, Number, Flex, Align, Layout, Spacing };
