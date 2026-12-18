export type DemoLoader = () => Promise<React.ComponentType>;

export const DEMO_COMPONENTS: Record<string, Record<string, DemoLoader>> = {
  accordion: {
    collapsed: () => import('@repo/ui/demos/accordion/collapsed').then((m) => m.Collapsed),
    default: () => import('@repo/ui/demos/accordion/default').then((m) => m.Default),
    multiple: () => import('@repo/ui/demos/accordion/multiple').then((m) => m.Multiple),
  },
  actions: {
    branches: () => import('@repo/ui/demos/actions/branches').then((m) => m.Branches),
    default: () => import('@repo/ui/demos/actions/default').then((m) => m.Default),
    'with-message': () => import('@repo/ui/demos/actions/with-message').then((m) => m.WithMessage),
  },
  'agent-run': {
    default: () => import('@repo/ui/demos/agent-run/default').then((m) => m.Default),
    live: () => import('@repo/ui/demos/agent-run/live').then((m) => m.Live),
  },
  'alert-dialog': {
    async: () => import('@repo/ui/demos/alert-dialog/async').then((m) => m.Async),
    default: () => import('@repo/ui/demos/alert-dialog/default').then((m) => m.Default),
  },
  'aspect-ratio': {
    default: () => import('@repo/ui/demos/aspect-ratio/default').then((m) => m.Default),
    ratios: () => import('@repo/ui/demos/aspect-ratio/ratios').then((m) => m.Ratios),
  },
  attachment: {
    cards: () => import('@repo/ui/demos/attachment/cards').then((m) => m.Cards),
    chips: () => import('@repo/ui/demos/attachment/chips').then((m) => m.Chips),
    default: () => import('@repo/ui/demos/attachment/default').then((m) => m.Default),
    uploading: () => import('@repo/ui/demos/attachment/uploading').then((m) => m.Uploading),
  },
  attachments: {
    default: () => import('@repo/ui/demos/attachments/default').then((m) => m.Default),
    variants: () => import('@repo/ui/demos/attachments/variants').then((m) => m.Variants),
  },
  avatar: {
    'avatar-group': () => import('@repo/ui/demos/avatar/avatar-group').then((m) => m.AvatarGroup),
    default: () => import('@repo/ui/demos/avatar/default').then((m) => m.Default),
    sizes: () => import('@repo/ui/demos/avatar/sizes').then((m) => m.Sizes),
    'with-fallback': () => import('@repo/ui/demos/avatar/with-fallback').then((m) => m.WithFallback),
  },
  badge: {
    default: () => import('@repo/ui/demos/badge/default').then((m) => m.Default),
    destructive: () => import('@repo/ui/demos/badge/destructive').then((m) => m.Destructive),
    outline: () => import('@repo/ui/demos/badge/outline').then((m) => m.Outline),
    secondary: () => import('@repo/ui/demos/badge/secondary').then((m) => m.Secondary),
    'with-icon': () => import('@repo/ui/demos/badge/with-icon').then((m) => m.WithIcon),
  },
  banner: {
    danger: () => import('@repo/ui/demos/banner/danger').then((m) => m.Danger),
    default: () => import('@repo/ui/demos/banner/default').then((m) => m.Default),
    dismissible: () => import('@repo/ui/demos/banner/dismissible').then((m) => m.Dismissible),
    info: () => import('@repo/ui/demos/banner/info').then((m) => m.Info),
    success: () => import('@repo/ui/demos/banner/success').then((m) => m.Success),
    variants: () => import('@repo/ui/demos/banner/variants').then((m) => m.Variants),
    warning: () => import('@repo/ui/demos/banner/warning').then((m) => m.Warning),
  },
  breadcrumb: {
    collapsed: () => import('@repo/ui/demos/breadcrumb/collapsed').then((m) => m.Collapsed),
    'custom-separator': () => import('@repo/ui/demos/breadcrumb/custom-separator').then((m) => m.CustomSeparator),
    default: () => import('@repo/ui/demos/breadcrumb/default').then((m) => m.Default),
  },
  bubble: {
    default: () => import('@repo/ui/demos/bubble/default').then((m) => m.Default),
    variants: () => import('@repo/ui/demos/bubble/variants').then((m) => m.Variants),
  },
  button: {
    default: () => import('@repo/ui/demos/button/default').then((m) => m.Default),
    destructive: () => import('@repo/ui/demos/button/destructive').then((m) => m.Destructive),
    ghost: () => import('@repo/ui/demos/button/ghost').then((m) => m.Ghost),
    link: () => import('@repo/ui/demos/button/link').then((m) => m.Link),
    outline: () => import('@repo/ui/demos/button/outline').then((m) => m.Outline),
    secondary: () => import('@repo/ui/demos/button/secondary').then((m) => m.Secondary),
    sizes: () => import('@repo/ui/demos/button/sizes').then((m) => m.Sizes),
    variants: () => import('@repo/ui/demos/button/variants').then((m) => m.Variants),
  },
  calendar: {
    default: () => import('@repo/ui/demos/calendar/default').then((m) => m.Default),
    'disabled-dates': () => import('@repo/ui/demos/calendar/disabled-dates').then((m) => m.DisabledDates),
    range: () => import('@repo/ui/demos/calendar/range').then((m) => m.Range),
  },
  callout: {
    danger: () => import('@repo/ui/demos/callout/danger').then((m) => m.Danger),
    default: () => import('@repo/ui/demos/callout/default').then((m) => m.Default),
    info: () => import('@repo/ui/demos/callout/info').then((m) => m.Info),
    success: () => import('@repo/ui/demos/callout/success').then((m) => m.Success),
    variants: () => import('@repo/ui/demos/callout/variants').then((m) => m.Variants),
    warning: () => import('@repo/ui/demos/callout/warning').then((m) => m.Warning),
  },
  card: {
    compact: () => import('@repo/ui/demos/card/compact').then((m) => m.Compact),
    default: () => import('@repo/ui/demos/card/default').then((m) => m.Default),
    ghost: () => import('@repo/ui/demos/card/ghost').then((m) => m.Ghost),
    outline: () => import('@repo/ui/demos/card/outline').then((m) => m.Outline),
  },
  center: {
    axis: () => import('@repo/ui/demos/center/axis').then((m) => m.Axis),
    default: () => import('@repo/ui/demos/center/default').then((m) => m.Default),
  },
  'chain-of-thought': {
    default: () => import('@repo/ui/demos/chain-of-thought/default').then((m) => m.Default),
  },
  chat: {
    default: () => import('@repo/ui/demos/chat/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/chat/streaming').then((m) => m.Streaming),
  },
  checkbox: {
    default: () => import('@repo/ui/demos/checkbox/default').then((m) => m.Default),
    disabled: () => import('@repo/ui/demos/checkbox/disabled').then((m) => m.Disabled),
    'with-label': () => import('@repo/ui/demos/checkbox/with-label').then((m) => m.WithLabel),
  },
  checkpoint: {
    default: () => import('@repo/ui/demos/checkpoint/default').then((m) => m.Default),
  },
  'code-block': {
    collapsible: () => import('@repo/ui/demos/code-block/collapsible').then((m) => m.Collapsible),
    default: () => import('@repo/ui/demos/code-block/default').then((m) => m.Default),
  },
  collapsible: {
    bordered: () => import('@repo/ui/demos/collapsible/bordered').then((m) => m.Bordered),
    card: () => import('@repo/ui/demos/collapsible/card').then((m) => m.Card),
    default: () => import('@repo/ui/demos/collapsible/default').then((m) => m.Default),
  },
  combobox: {
    async: () => import('@repo/ui/demos/combobox/async').then((m) => m.Async),
    creatable: () => import('@repo/ui/demos/combobox/creatable').then((m) => m.Creatable),
    default: () => import('@repo/ui/demos/combobox/default').then((m) => m.Default),
    multiple: () => import('@repo/ui/demos/combobox/multiple').then((m) => m.Multiple),
  },
  command: {
    default: () => import('@repo/ui/demos/command/default').then((m) => m.Default),
  },
  composer: {
    default: () => import('@repo/ui/demos/composer/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/composer/streaming').then((m) => m.Streaming),
  },
  confirm: {
    default: () => import('@repo/ui/demos/confirm/default').then((m) => m.Default),
    hook: () => import('@repo/ui/demos/confirm/hook').then((m) => m.Hook),
    'with-text': () => import('@repo/ui/demos/confirm/with-text').then((m) => m.WithText),
  },
  confirmation: {
    async: () => import('@repo/ui/demos/confirmation/async').then((m) => m.Async),
    default: () => import('@repo/ui/demos/confirmation/default').then((m) => m.Default),
  },
  container: {
    default: () => import('@repo/ui/demos/container/default').then((m) => m.Default),
  },
  context: {
    default: () => import('@repo/ui/demos/context/default').then((m) => m.Default),
  },
  'context-menu': {
    default: () => import('@repo/ui/demos/context-menu/default').then((m) => m.Default),
  },
  conversation: {
    default: () => import('@repo/ui/demos/conversation/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/conversation/streaming').then((m) => m.Streaming),
  },
  'data-table': {
    compact: () => import('@repo/ui/demos/data-table/compact').then((m) => m.Compact),
    default: () => import('@repo/ui/demos/data-table/default').then((m) => m.Default),
  },
  'date-picker': {
    default: () => import('@repo/ui/demos/date-picker/default').then((m) => m.Default),
    range: () => import('@repo/ui/demos/date-picker/range').then((m) => m.Range),
  },
  dialog: {
    alert: () => import('@repo/ui/demos/dialog/alert').then((m) => m.Alert),
    default: () => import('@repo/ui/demos/dialog/default').then((m) => m.Default),
  },
  dock: {
    default: () => import('@repo/ui/demos/dock/default').then((m) => m.Default),
    links: () => import('@repo/ui/demos/dock/links').then((m) => m.Links),
  },
  drawer: {
    default: () => import('@repo/ui/demos/drawer/default').then((m) => m.Default),
    form: () => import('@repo/ui/demos/drawer/form').then((m) => m.Form),
    positions: () => import('@repo/ui/demos/drawer/positions').then((m) => m.Positions),
  },
  'dropdown-menu': {
    checkboxes: () => import('@repo/ui/demos/dropdown-menu/checkboxes').then((m) => m.Checkboxes),
    default: () => import('@repo/ui/demos/dropdown-menu/default').then((m) => m.Default),
    'radio-group': () => import('@repo/ui/demos/dropdown-menu/radio-group').then((m) => m.RadioGroup),
  },
  empty: {
    default: () => import('@repo/ui/demos/empty/default').then((m) => m.Default),
    outline: () => import('@repo/ui/demos/empty/outline').then((m) => m.Outline),
  },
  field: {
    default: () => import('@repo/ui/demos/field/default').then((m) => m.Default),
    fieldset: () => import('@repo/ui/demos/field/fieldset').then((m) => m.Fieldset),
    horizontal: () => import('@repo/ui/demos/field/horizontal').then((m) => m.Horizontal),
    'with-error': () => import('@repo/ui/demos/field/with-error').then((m) => m.WithError),
  },
  'file-tree': {
    default: () => import('@repo/ui/demos/file-tree/default').then((m) => m.Default),
  },
  'file-upload': {
    avatar: () => import('@repo/ui/demos/file-upload/avatar').then((m) => m.Avatar),
    compact: () => import('@repo/ui/demos/file-upload/compact').then((m) => m.Compact),
    default: () => import('@repo/ui/demos/file-upload/default').then((m) => m.Default),
    images: () => import('@repo/ui/demos/file-upload/images').then((m) => m.Images),
    multiple: () => import('@repo/ui/demos/file-upload/multiple').then((m) => m.Multiple),
    'upload-progress': () => import('@repo/ui/demos/file-upload/upload-progress').then((m) => m.UploadProgress),
  },
  flex: {
    default: () => import('@repo/ui/demos/flex/default').then((m) => m.Default),
  },
  form: {
    default: () => import('@repo/ui/demos/form/default').then((m) => m.Default),
    'server-errors': () => import('@repo/ui/demos/form/server-errors').then((m) => m.ServerErrors),
  },
  frame: {
    default: () => import('@repo/ui/demos/frame/default').then((m) => m.Default),
    stacked: () => import('@repo/ui/demos/frame/stacked').then((m) => m.Stacked),
  },
  grid: {
    default: () => import('@repo/ui/demos/grid/default').then((m) => m.Default),
  },
  'hover-card': {
    default: () => import('@repo/ui/demos/hover-card/default').then((m) => m.Default),
    'link-preview': () => import('@repo/ui/demos/hover-card/link-preview').then((m) => m.LinkPreview),
  },
  'icon-tile': {
    default: () => import('@repo/ui/demos/icon-tile/default').then((m) => m.Default),
    radius: () => import('@repo/ui/demos/icon-tile/radius').then((m) => m.Radius),
    sizes: () => import('@repo/ui/demos/icon-tile/sizes').then((m) => m.Sizes),
    text: () => import('@repo/ui/demos/icon-tile/text').then((m) => m.Text),
    tones: () => import('@repo/ui/demos/icon-tile/tones').then((m) => m.Tones),
    variants: () => import('@repo/ui/demos/icon-tile/variants').then((m) => m.Variants),
  },
  'inline-citation': {
    default: () => import('@repo/ui/demos/inline-citation/default').then((m) => m.Default),
  },
  input: {
    default: () => import('@repo/ui/demos/input/default').then((m) => m.Default),
    disabled: () => import('@repo/ui/demos/input/disabled').then((m) => m.Disabled),
    sizes: () => import('@repo/ui/demos/input/sizes').then((m) => m.Sizes),
    'with-error': () => import('@repo/ui/demos/input/with-error').then((m) => m.WithError),
    'with-icon': () => import('@repo/ui/demos/input/with-icon').then((m) => m.WithIcon),
    'with-label': () => import('@repo/ui/demos/input/with-label').then((m) => m.WithLabel),
  },
  'input-otp': {
    alphanumeric: () => import('@repo/ui/demos/input-otp/alphanumeric').then((m) => m.Alphanumeric),
    default: () => import('@repo/ui/demos/input-otp/default').then((m) => m.Default),
  },
  kbd: {
    default: () => import('@repo/ui/demos/kbd/default').then((m) => m.Default),
    sizes: () => import('@repo/ui/demos/kbd/sizes').then((m) => m.Sizes),
    variants: () => import('@repo/ui/demos/kbd/variants').then((m) => m.Variants),
    'with-group': () => import('@repo/ui/demos/kbd/with-group').then((m) => m.WithGroup),
  },
  label: {
    default: () => import('@repo/ui/demos/label/default').then((m) => m.Default),
    required: () => import('@repo/ui/demos/label/required').then((m) => m.Required),
  },
  menubar: {
    default: () => import('@repo/ui/demos/menubar/default').then((m) => m.Default),
  },
  message: {
    default: () => import('@repo/ui/demos/message/default').then((m) => m.Default),
    grouped: () => import('@repo/ui/demos/message/grouped').then((m) => m.Grouped),
  },
  'model-selector': {
    default: () => import('@repo/ui/demos/model-selector/default').then((m) => m.Default),
    'in-prompt-input': () => import('@repo/ui/demos/model-selector/in-prompt-input').then((m) => m.InPromptInput),
  },
  'navigation-menu': {
    badges: () => import('@repo/ui/demos/navigation-menu/badges').then((m) => m.Badges),
    default: () => import('@repo/ui/demos/navigation-menu/default').then((m) => m.Default),
  },
  'number-field': {
    currency: () => import('@repo/ui/demos/number-field/currency').then((m) => m.Currency),
    default: () => import('@repo/ui/demos/number-field/default').then((m) => m.Default),
    percent: () => import('@repo/ui/demos/number-field/percent').then((m) => m.Percent),
  },
  pagination: {
    compact: () => import('@repo/ui/demos/pagination/compact').then((m) => m.Compact),
    default: () => import('@repo/ui/demos/pagination/default').then((m) => m.Default),
  },
  plan: {
    default: () => import('@repo/ui/demos/plan/default').then((m) => m.Default),
    live: () => import('@repo/ui/demos/plan/live').then((m) => m.Live),
    statuses: () => import('@repo/ui/demos/plan/statuses').then((m) => m.Statuses),
  },
  popover: {
    default: () => import('@repo/ui/demos/popover/default').then((m) => m.Default),
  },
  progress: {
    default: () => import('@repo/ui/demos/progress/default').then((m) => m.Default),
    indeterminate: () => import('@repo/ui/demos/progress/indeterminate').then((m) => m.Indeterminate),
    'with-value': () => import('@repo/ui/demos/progress/with-value').then((m) => m.WithValue),
  },
  'prompt-input': {
    attachments: () => import('@repo/ui/demos/prompt-input/attachments').then((m) => m.Attachments),
    default: () => import('@repo/ui/demos/prompt-input/default').then((m) => m.Default),
    statuses: () => import('@repo/ui/demos/prompt-input/statuses').then((m) => m.Statuses),
  },
  queue: {
    default: () => import('@repo/ui/demos/queue/default').then((m) => m.Default),
  },
  radio: {
    default: () => import('@repo/ui/demos/radio/default').then((m) => m.Default),
    disabled: () => import('@repo/ui/demos/radio/disabled').then((m) => m.Disabled),
    'with-label': () => import('@repo/ui/demos/radio/with-label').then((m) => m.WithLabel),
  },
  rating: {
    'custom-icon': () => import('@repo/ui/demos/rating/custom-icon').then((m) => m.CustomIcon),
    default: () => import('@repo/ui/demos/rating/default').then((m) => m.Default),
    half: () => import('@repo/ui/demos/rating/half').then((m) => m.Half),
    'read-only': () => import('@repo/ui/demos/rating/read-only').then((m) => m.ReadOnly),
    sizes: () => import('@repo/ui/demos/rating/sizes').then((m) => m.Sizes),
  },
  reasoning: {
    default: () => import('@repo/ui/demos/reasoning/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/reasoning/streaming').then((m) => m.Streaming),
  },
  resizable: {
    default: () => import('@repo/ui/demos/resizable/default').then((m) => m.Default),
    nested: () => import('@repo/ui/demos/resizable/nested').then((m) => m.Nested),
    vertical: () => import('@repo/ui/demos/resizable/vertical').then((m) => m.Vertical),
  },
  response: {
    default: () => import('@repo/ui/demos/response/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/response/streaming').then((m) => m.Streaming),
  },
  'scroll-area': {
    both: () => import('@repo/ui/demos/scroll-area/both').then((m) => m.Both),
    default: () => import('@repo/ui/demos/scroll-area/default').then((m) => m.Default),
    horizontal: () => import('@repo/ui/demos/scroll-area/horizontal').then((m) => m.Horizontal),
  },
  'search-command': {
    controlled: () => import('@repo/ui/demos/search-command/controlled').then((m) => m.Controlled),
    default: () => import('@repo/ui/demos/search-command/default').then((m) => m.Default),
  },
  section: {
    backgrounds: () => import('@repo/ui/demos/section/backgrounds').then((m) => m.Backgrounds),
    centered: () => import('@repo/ui/demos/section/centered').then((m) => m.Centered),
    default: () => import('@repo/ui/demos/section/default').then((m) => m.Default),
  },
  select: {
    default: () => import('@repo/ui/demos/select/default').then((m) => m.Default),
    'grouped-items': () => import('@repo/ui/demos/select/grouped-items').then((m) => m.GroupedItems),
  },
  separator: {
    default: () => import('@repo/ui/demos/separator/default').then((m) => m.Default),
    'with-label': () => import('@repo/ui/demos/separator/with-label').then((m) => m.WithLabel),
  },
  'settings-row': {
    danger: () => import('@repo/ui/demos/settings-row/danger').then((m) => m.Danger),
    default: () => import('@repo/ui/demos/settings-row/default').then((m) => m.Default),
  },
  sheet: {
    default: () => import('@repo/ui/demos/sheet/default').then((m) => m.Default),
    sides: () => import('@repo/ui/demos/sheet/sides').then((m) => m.Sides),
    sizes: () => import('@repo/ui/demos/sheet/sizes').then((m) => m.Sizes),
  },
  shimmer: {
    default: () => import('@repo/ui/demos/shimmer/default').then((m) => m.Default),
    sizes: () => import('@repo/ui/demos/shimmer/sizes').then((m) => m.Sizes),
  },
  sidebar: {
    default: () => import('@repo/ui/demos/sidebar/default').then((m) => m.Default),
    icon: () => import('@repo/ui/demos/sidebar/icon').then((m) => m.Icon),
  },
  skeleton: {
    card: () => import('@repo/ui/demos/skeleton/card').then((m) => m.Card),
    default: () => import('@repo/ui/demos/skeleton/default').then((m) => m.Default),
  },
  slider: {
    default: () => import('@repo/ui/demos/slider/default').then((m) => m.Default),
    range: () => import('@repo/ui/demos/slider/range').then((m) => m.Range),
    vertical: () => import('@repo/ui/demos/slider/vertical').then((m) => m.Vertical),
  },
  sources: {
    default: () => import('@repo/ui/demos/sources/default').then((m) => m.Default),
    open: () => import('@repo/ui/demos/sources/open').then((m) => m.Open),
  },
  spacer: {
    default: () => import('@repo/ui/demos/spacer/default').then((m) => m.Default),
    fixed: () => import('@repo/ui/demos/spacer/fixed').then((m) => m.Fixed),
  },
  spinner: {
    default: () => import('@repo/ui/demos/spinner/default').then((m) => m.Default),
    sizes: () => import('@repo/ui/demos/spinner/sizes').then((m) => m.Sizes),
    variants: () => import('@repo/ui/demos/spinner/variants').then((m) => m.Variants),
  },
  split: {
    default: () => import('@repo/ui/demos/split/default').then((m) => m.Default),
    ratios: () => import('@repo/ui/demos/split/ratios').then((m) => m.Ratios),
    reverse: () => import('@repo/ui/demos/split/reverse').then((m) => m.Reverse),
  },
  sprite: {
    default: () => import('@repo/ui/demos/sprite/default').then((m) => m.Default),
    parts: () => import('@repo/ui/demos/sprite/parts').then((m) => m.Parts),
    seeds: () => import('@repo/ui/demos/sprite/seeds').then((m) => m.Seeds),
    states: () => import('@repo/ui/demos/sprite/states').then((m) => m.States),
  },
  stack: {
    default: () => import('@repo/ui/demos/stack/default').then((m) => m.Default),
  },
  'stack-trace': {
    default: () => import('@repo/ui/demos/stack-trace/default').then((m) => m.Default),
  },
  subagent: {
    default: () => import('@repo/ui/demos/subagent/default').then((m) => m.Default),
    statuses: () => import('@repo/ui/demos/subagent/statuses').then((m) => m.Statuses),
  },
  suggestion: {
    default: () => import('@repo/ui/demos/suggestion/default').then((m) => m.Default),
    variants: () => import('@repo/ui/demos/suggestion/variants').then((m) => m.Variants),
  },
  'swipe-item': {
    default: () => import('@repo/ui/demos/swipe-item/default').then((m) => m.Default),
  },
  switch: {
    default: () => import('@repo/ui/demos/switch/default').then((m) => m.Default),
    disabled: () => import('@repo/ui/demos/switch/disabled').then((m) => m.Disabled),
    'with-label': () => import('@repo/ui/demos/switch/with-label').then((m) => m.WithLabel),
  },
  table: {
    compact: () => import('@repo/ui/demos/table/compact').then((m) => m.Compact),
    default: () => import('@repo/ui/demos/table/default').then((m) => m.Default),
    striped: () => import('@repo/ui/demos/table/striped').then((m) => m.Striped),
    'with-actions': () => import('@repo/ui/demos/table/with-actions').then((m) => m.WithActions),
  },
  tabs: {
    default: () => import('@repo/ui/demos/tabs/default').then((m) => m.Default),
    vertical: () => import('@repo/ui/demos/tabs/vertical').then((m) => m.Vertical),
  },
  task: {
    default: () => import('@repo/ui/demos/task/default').then((m) => m.Default),
    statuses: () => import('@repo/ui/demos/task/statuses').then((m) => m.Statuses),
  },
  terminal: {
    default: () => import('@repo/ui/demos/terminal/default').then((m) => m.Default),
    streaming: () => import('@repo/ui/demos/terminal/streaming').then((m) => m.Streaming),
  },
  'test-results': {
    default: () => import('@repo/ui/demos/test-results/default').then((m) => m.Default),
  },
  textarea: {
    'auto-resize': () => import('@repo/ui/demos/textarea/auto-resize').then((m) => m.AutoResize),
    default: () => import('@repo/ui/demos/textarea/default').then((m) => m.Default),
    'with-count': () => import('@repo/ui/demos/textarea/with-count').then((m) => m.WithCount),
    'with-error': () => import('@repo/ui/demos/textarea/with-error').then((m) => m.WithError),
    'with-label': () => import('@repo/ui/demos/textarea/with-label').then((m) => m.WithLabel),
  },
  timeline: {
    alternate: () => import('@repo/ui/demos/timeline/alternate').then((m) => m.Alternate),
    default: () => import('@repo/ui/demos/timeline/default').then((m) => m.Default),
    horizontal: () => import('@repo/ui/demos/timeline/horizontal').then((m) => m.Horizontal),
    icons: () => import('@repo/ui/demos/timeline/icons').then((m) => m.Icons),
    'left-dates': () => import('@repo/ui/demos/timeline/left-dates').then((m) => m.LeftDates),
  },
  toast: {
    default: () => import('@repo/ui/demos/toast/default').then((m) => m.Default),
    positions: () => import('@repo/ui/demos/toast/positions').then((m) => m.Positions),
    variants: () => import('@repo/ui/demos/toast/variants').then((m) => m.Variants),
    'with-action': () => import('@repo/ui/demos/toast/with-action').then((m) => m.WithAction),
  },
  toggle: {
    default: () => import('@repo/ui/demos/toggle/default').then((m) => m.Default),
    'with-text': () => import('@repo/ui/demos/toggle/with-text').then((m) => m.WithText),
  },
  'toggle-group': {
    default: () => import('@repo/ui/demos/toggle-group/default').then((m) => m.Default),
    multiple: () => import('@repo/ui/demos/toggle-group/multiple').then((m) => m.Multiple),
    outline: () => import('@repo/ui/demos/toggle-group/outline').then((m) => m.Outline),
  },
  tool: {
    approval: () => import('@repo/ui/demos/tool/approval').then((m) => m.Approval),
    default: () => import('@repo/ui/demos/tool/default').then((m) => m.Default),
    statuses: () => import('@repo/ui/demos/tool/statuses').then((m) => m.Statuses),
  },
  toolbar: {
    default: () => import('@repo/ui/demos/toolbar/default').then((m) => m.Default),
  },
  tooltip: {
    default: () => import('@repo/ui/demos/tooltip/default').then((m) => m.Default),
    positions: () => import('@repo/ui/demos/tooltip/positions').then((m) => m.Positions),
  },
  tree: {
    default: () => import('@repo/ui/demos/tree/default').then((m) => m.Default),
    icons: () => import('@repo/ui/demos/tree/icons').then((m) => m.Icons),
    lines: () => import('@repo/ui/demos/tree/lines').then((m) => m.Lines),
    'plus-minus': () => import('@repo/ui/demos/tree/plus-minus').then((m) => m.PlusMinus),
  },
  typography: {
    'custom-tag': () => import('@repo/ui/demos/typography/custom-tag').then((m) => m.CustomTag),
    default: () => import('@repo/ui/demos/typography/default').then((m) => m.Default),
    headings: () => import('@repo/ui/demos/typography/headings').then((m) => m.Headings),
    'lead-muted': () => import('@repo/ui/demos/typography/lead-muted').then((m) => m.LeadMuted),
  },
};
