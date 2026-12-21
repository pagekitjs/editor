import type { UIManager } from '../managers/ui';
import DeviceModeSwitcher from '../components/DeviceModeSwitcher.vue';
import BackButton from '../components/header/BackButton.vue';
import PanelNav from '../components/header/PanelNav.vue';
import Title from '../components/header/Title.vue';
import ToggleInspector from '../components/header/ToggleInspector.vue';
import HistoryButtons from '../components/header/HistoryButtons.vue';
import SaveButton from '../components/header/SaveButton.vue';

export interface DefaultHeaderActionOptions {
  hasSaveHandler?: boolean;
}

export function registerDefaultHeaderActions(ui: UIManager, options: DefaultHeaderActionOptions = {}) {
  // Left side actions: Exit + Panel navigation
  ui.registerHeaderAction({
    id: 'back-button',
    slot: 'left',
    render: BackButton,
    order: -20,
  });

  ui.registerHeaderAction({
    id: 'panel-nav',
    slot: 'left',
    render: PanelNav,
    order: -10,
  });

  // Center actions: Title / Page context
  ui.registerHeaderAction({
    id: 'title',
    slot: 'center',
    render: Title,
    order: -10,
  });

  // Right side actions: Inspector, Device Switcher, [Undo | Redo] Group, Save
  ui.registerHeaderAction({
    id: 'inspection-mode',
    slot: 'right',
    render: ToggleInspector,
    order: -40,
  });

  ui.registerHeaderAction({
    id: 'device-mode',
    slot: 'right',
    render: DeviceModeSwitcher,
    order: -30,
  });

  ui.registerHeaderAction({
    id: 'history',
    slot: 'right',
    render: HistoryButtons,
    order: -20,
  });

  if (options.hasSaveHandler) {
    ui.registerHeaderAction({
      id: 'save',
      slot: 'right',
      render: SaveButton,
      order: 100,
    });
  }
}
