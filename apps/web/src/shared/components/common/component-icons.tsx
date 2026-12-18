import { AlignCenterIcon } from '@nachui/ui/icons/align-center';
import { BellIcon } from '@nachui/ui/icons/bell';
import { BrowserIcon } from '@nachui/ui/icons/browser';
import { CardsIcon } from '@nachui/ui/icons/cards';
import { CheckSquareIcon } from '@nachui/ui/icons/check-square';
import { ChevronsDownUpIcon } from '@nachui/ui/icons/chevrons-down-up';
import { ChevronsUpDownIcon } from '@nachui/ui/icons/chevrons-up-down';
import { CircleDotIcon } from '@nachui/ui/icons/circle-dot';
import { CursorIcon } from '@nachui/ui/icons/cursor';
import { DistributeHorizontalIcon } from '@nachui/ui/icons/distribute-horizontal';
import { FolderIcon } from '@nachui/ui/icons/folder';
import { FrameIcon } from '@nachui/ui/icons/frame';
import { GamepadIcon } from '@nachui/ui/icons/gamepad';
import { GaugeIcon } from '@nachui/ui/icons/gauge';
import { GridIcon } from '@nachui/ui/icons/grid';
import { HelpCircleIcon } from '@nachui/ui/icons/help-circle';
import { InfoIcon } from '@nachui/ui/icons/info';
import { KeyboardIcon } from '@nachui/ui/icons/keyboard';
import { LayersIcon } from '@nachui/ui/icons/layers';
import { LoaderIcon } from '@nachui/ui/icons/loader';
import { MegaphoneIcon } from '@nachui/ui/icons/megaphone';
import { MenuIcon } from '@nachui/ui/icons/menu';
import { MessageCircleIcon } from '@nachui/ui/icons/message-circle';
import { NavigationIcon } from '@nachui/ui/icons/navigation';
import { PanelRightIcon } from '@nachui/ui/icons/panel-right';
import { RectangleIcon } from '@nachui/ui/icons/rectangle';
import { RouteIcon } from '@nachui/ui/icons/route';
import { SeparatorHorizontalIcon } from '@nachui/ui/icons/separator-horizontal';
import { SquareIcon } from '@nachui/ui/icons/square';
import { TableIcon } from '@nachui/ui/icons/table';
import { TagIcon } from '@nachui/ui/icons/tag';
import { TerminalIcon } from '@nachui/ui/icons/terminal';
import { TextCursorInputIcon } from '@nachui/ui/icons/text-cursor-input';
import { ToggleIcon } from '@nachui/ui/icons/toggle';
import { TypeIcon } from '@nachui/ui/icons/type';
import { UserCircleIcon } from '@nachui/ui/icons/user-circle';

type IconComponentProps = React.SVGProps<SVGSVGElement> & { size?: number | string };

type IconComponent = React.ComponentType<IconComponentProps>;

const COMPONENT_ICONS: Record<string, IconComponent> = {
  accordion: ChevronsUpDownIcon,
  avatar: UserCircleIcon,
  badge: TagIcon,
  banner: MegaphoneIcon,
  breadcrumb: RouteIcon,
  button: CursorIcon,
  callout: InfoIcon,
  card: CardsIcon,
  checkbox: CheckSquareIcon,
  collapsible: ChevronsDownUpIcon,
  command: TerminalIcon,
  dialog: AlignCenterIcon,
  drawer: PanelRightIcon,
  'dropdown-menu': MenuIcon,
  files: FolderIcon,
  input: TextCursorInputIcon,
  kbd: KeyboardIcon,
  label: TagIcon,
  'navigation-menu': NavigationIcon,
  popover: MessageCircleIcon,
  progress: GaugeIcon,
  radio: CircleDotIcon,
  select: ChevronsUpDownIcon,
  separator: SeparatorHorizontalIcon,
  skeleton: RectangleIcon,
  spinner: LoaderIcon,
  sprite: GamepadIcon,
  switch: ToggleIcon,
  table: TableIcon,
  tabs: BrowserIcon,
  toast: BellIcon,
  tooltip: HelpCircleIcon,
  typography: TypeIcon,

  flex: DistributeHorizontalIcon,
  stack: LayersIcon,
  grid: GridIcon,
  container: FrameIcon,
};

export const FALLBACK_ICON = SquareIcon;

export function getComponentIcon(href: string): IconComponent {
  const slug = href.split('/').pop() || '';
  return COMPONENT_ICONS[slug] ?? FALLBACK_ICON;
}

export function ComponentIcon({ href, ...props }: IconComponentProps & { href: string }) {
  const Icon = COMPONENT_ICONS[href.split('/').pop() || ''] ?? FALLBACK_ICON;
  return <Icon {...props} />;
}
