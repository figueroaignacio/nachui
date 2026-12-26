export type DemoLoader = () => Promise<React.ComponentType>;

export const DEMO_COMPONENTS: Record<string, Record<string, DemoLoader>> = {
  accordion: {
    collapsed: () => import('@nachui/ui/demos/accordion/collapsed').then((m) => m.Collapsed),
    default: () => import('@nachui/ui/demos/accordion/default').then((m) => m.Default),
    multiple: () => import('@nachui/ui/demos/accordion/multiple').then((m) => m.Multiple),
    plain: () => import('@nachui/ui/demos/accordion/plain').then((m) => m.Plain),
    slot: () => import('@nachui/ui/demos/accordion/slot').then((m) => m.Slot),
    split: () => import('@nachui/ui/demos/accordion/split').then((m) => m.Split),
  },
  actions: {
    branches: () => import('@nachui/ui/demos/actions/branches').then((m) => m.Branches),
    default: () => import('@nachui/ui/demos/actions/default').then((m) => m.Default),
    'with-message': () => import('@nachui/ui/demos/actions/with-message').then((m) => m.WithMessage),
  },
  'alert-dialog': {
    async: () => import('@nachui/ui/demos/alert-dialog/async').then((m) => m.Async),
    default: () => import('@nachui/ui/demos/alert-dialog/default').then((m) => m.Default),
    details: () => import('@nachui/ui/demos/alert-dialog/details').then((m) => m.Details),
    plain: () => import('@nachui/ui/demos/alert-dialog/plain').then((m) => m.Plain),
  },
  'aspect-ratio': {
    default: () => import('@nachui/ui/demos/aspect-ratio/default').then((m) => m.Default),
    ratios: () => import('@nachui/ui/demos/aspect-ratio/ratios').then((m) => m.Ratios),
  },
  attachment: {
    cards: () => import('@nachui/ui/demos/attachment/cards').then((m) => m.Cards),
    chips: () => import('@nachui/ui/demos/attachment/chips').then((m) => m.Chips),
    default: () => import('@nachui/ui/demos/attachment/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/attachment/plain').then((m) => m.Plain),
    uploading: () => import('@nachui/ui/demos/attachment/uploading').then((m) => m.Uploading),
  },
  attachments: {
    default: () => import('@nachui/ui/demos/attachments/default').then((m) => m.Default),
    variants: () => import('@nachui/ui/demos/attachments/variants').then((m) => m.Variants),
  },
  avatar: {
    'avatar-group': () => import('@nachui/ui/demos/avatar/avatar-group').then((m) => m.AvatarGroup),
    default: () => import('@nachui/ui/demos/avatar/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/avatar/plain').then((m) => m.Plain),
    sizes: () => import('@nachui/ui/demos/avatar/sizes').then((m) => m.Sizes),
    status: () => import('@nachui/ui/demos/avatar/status').then((m) => m.Status),
    'with-fallback': () => import('@nachui/ui/demos/avatar/with-fallback').then((m) => m.WithFallback),
  },
  badge: {
    default: () => import('@nachui/ui/demos/badge/default').then((m) => m.Default),
    destructive: () => import('@nachui/ui/demos/badge/destructive').then((m) => m.Destructive),
    outline: () => import('@nachui/ui/demos/badge/outline').then((m) => m.Outline),
    plain: () => import('@nachui/ui/demos/badge/plain').then((m) => m.Plain),
    secondary: () => import('@nachui/ui/demos/badge/secondary').then((m) => m.Secondary),
    'with-icon': () => import('@nachui/ui/demos/badge/with-icon').then((m) => m.WithIcon),
  },
  banner: {
    default: () => import('@nachui/ui/demos/banner/default').then((m) => m.Default),
    destructive: () => import('@nachui/ui/demos/banner/destructive').then((m) => m.Destructive),
    dismissible: () => import('@nachui/ui/demos/banner/dismissible').then((m) => m.Dismissible),
    info: () => import('@nachui/ui/demos/banner/info').then((m) => m.Info),
    plain: () => import('@nachui/ui/demos/banner/plain').then((m) => m.Plain),
    success: () => import('@nachui/ui/demos/banner/success').then((m) => m.Success),
    variants: () => import('@nachui/ui/demos/banner/variants').then((m) => m.Variants),
    warning: () => import('@nachui/ui/demos/banner/warning').then((m) => m.Warning),
  },
  breadcrumb: {
    collapsed: () => import('@nachui/ui/demos/breadcrumb/collapsed').then((m) => m.Collapsed),
    'custom-separator': () => import('@nachui/ui/demos/breadcrumb/custom-separator').then((m) => m.CustomSeparator),
    default: () => import('@nachui/ui/demos/breadcrumb/default').then((m) => m.Default),
    folded: () => import('@nachui/ui/demos/breadcrumb/folded').then((m) => m.Folded),
    plain: () => import('@nachui/ui/demos/breadcrumb/plain').then((m) => m.Plain),
  },
  bubble: {
    default: () => import('@nachui/ui/demos/bubble/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/bubble/plain').then((m) => m.Plain),
    variants: () => import('@nachui/ui/demos/bubble/variants').then((m) => m.Variants),
  },
  button: {
    default: () => import('@nachui/ui/demos/button/default').then((m) => m.Default),
    destructive: () => import('@nachui/ui/demos/button/destructive').then((m) => m.Destructive),
    ghost: () => import('@nachui/ui/demos/button/ghost').then((m) => m.Ghost),
    link: () => import('@nachui/ui/demos/button/link').then((m) => m.Link),
    outline: () => import('@nachui/ui/demos/button/outline').then((m) => m.Outline),
    plain: () => import('@nachui/ui/demos/button/plain').then((m) => m.Plain),
    secondary: () => import('@nachui/ui/demos/button/secondary').then((m) => m.Secondary),
    sizes: () => import('@nachui/ui/demos/button/sizes').then((m) => m.Sizes),
    variants: () => import('@nachui/ui/demos/button/variants').then((m) => m.Variants),
  },
  calendar: {
    default: () => import('@nachui/ui/demos/calendar/default').then((m) => m.Default),
    'disabled-dates': () => import('@nachui/ui/demos/calendar/disabled-dates').then((m) => m.DisabledDates),
    plain: () => import('@nachui/ui/demos/calendar/plain').then((m) => m.Plain),
    range: () => import('@nachui/ui/demos/calendar/range').then((m) => m.Range),
  },
  callout: {
    default: () => import('@nachui/ui/demos/callout/default').then((m) => m.Default),
    destructive: () => import('@nachui/ui/demos/callout/destructive').then((m) => m.Destructive),
    info: () => import('@nachui/ui/demos/callout/info').then((m) => m.Info),
    plain: () => import('@nachui/ui/demos/callout/plain').then((m) => m.Plain),
    success: () => import('@nachui/ui/demos/callout/success').then((m) => m.Success),
    variants: () => import('@nachui/ui/demos/callout/variants').then((m) => m.Variants),
    warning: () => import('@nachui/ui/demos/callout/warning').then((m) => m.Warning),
  },
  card: {
    compact: () => import('@nachui/ui/demos/card/compact').then((m) => m.Compact),
    default: () => import('@nachui/ui/demos/card/default').then((m) => m.Default),
    ghost: () => import('@nachui/ui/demos/card/ghost').then((m) => m.Ghost),
    plain: () => import('@nachui/ui/demos/card/plain').then((m) => m.Plain),
    secondary: () => import('@nachui/ui/demos/card/secondary').then((m) => m.Secondary),
  },
  center: {
    axis: () => import('@nachui/ui/demos/center/axis').then((m) => m.Axis),
    default: () => import('@nachui/ui/demos/center/default').then((m) => m.Default),
  },
  'chain-of-thought': {
    default: () => import('@nachui/ui/demos/chain-of-thought/default').then((m) => m.Default),
  },
  checkbox: {
    default: () => import('@nachui/ui/demos/checkbox/default').then((m) => m.Default),
    disabled: () => import('@nachui/ui/demos/checkbox/disabled').then((m) => m.Disabled),
    plain: () => import('@nachui/ui/demos/checkbox/plain').then((m) => m.Plain),
    'with-label': () => import('@nachui/ui/demos/checkbox/with-label').then((m) => m.WithLabel),
  },
  checkpoint: {
    default: () => import('@nachui/ui/demos/checkpoint/default').then((m) => m.Default),
  },
  'code-block': {
    collapsible: () => import('@nachui/ui/demos/code-block/collapsible').then((m) => m.Collapsible),
    default: () => import('@nachui/ui/demos/code-block/default').then((m) => m.Default),
  },
  collapsible: {
    card: () => import('@nachui/ui/demos/collapsible/card').then((m) => m.Card),
    default: () => import('@nachui/ui/demos/collapsible/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/collapsible/plain').then((m) => m.Plain),
    secondary: () => import('@nachui/ui/demos/collapsible/secondary').then((m) => m.Secondary),
  },
  combobox: {
    async: () => import('@nachui/ui/demos/combobox/async').then((m) => m.Async),
    creatable: () => import('@nachui/ui/demos/combobox/creatable').then((m) => m.Creatable),
    default: () => import('@nachui/ui/demos/combobox/default').then((m) => m.Default),
    multiple: () => import('@nachui/ui/demos/combobox/multiple').then((m) => m.Multiple),
    plain: () => import('@nachui/ui/demos/combobox/plain').then((m) => m.Plain),
  },
  command: {
    default: () => import('@nachui/ui/demos/command/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/command/plain').then((m) => m.Plain),
  },
  confirmation: {
    async: () => import('@nachui/ui/demos/confirmation/async').then((m) => m.Async),
    default: () => import('@nachui/ui/demos/confirmation/default').then((m) => m.Default),
  },
  container: {
    default: () => import('@nachui/ui/demos/container/default').then((m) => m.Default),
  },
  context: {
    default: () => import('@nachui/ui/demos/context/default').then((m) => m.Default),
  },
  'context-menu': {
    default: () => import('@nachui/ui/demos/context-menu/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/context-menu/plain').then((m) => m.Plain),
  },
  conversation: {
    default: () => import('@nachui/ui/demos/conversation/default').then((m) => m.Default),
    streaming: () => import('@nachui/ui/demos/conversation/streaming').then((m) => m.Streaming),
  },
  'date-picker': {
    default: () => import('@nachui/ui/demos/date-picker/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/date-picker/plain').then((m) => m.Plain),
    range: () => import('@nachui/ui/demos/date-picker/range').then((m) => m.Range),
  },
  dialog: {
    default: () => import('@nachui/ui/demos/dialog/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/dialog/plain').then((m) => m.Plain),
  },
  dock: {
    default: () => import('@nachui/ui/demos/dock/default').then((m) => m.Default),
    links: () => import('@nachui/ui/demos/dock/links').then((m) => m.Links),
    plain: () => import('@nachui/ui/demos/dock/plain').then((m) => m.Plain),
  },
  drawer: {
    default: () => import('@nachui/ui/demos/drawer/default').then((m) => m.Default),
    form: () => import('@nachui/ui/demos/drawer/form').then((m) => m.Form),
    plain: () => import('@nachui/ui/demos/drawer/plain').then((m) => m.Plain),
    positions: () => import('@nachui/ui/demos/drawer/positions').then((m) => m.Positions),
  },
  'dropdown-menu': {
    checkboxes: () => import('@nachui/ui/demos/dropdown-menu/checkboxes').then((m) => m.Checkboxes),
    default: () => import('@nachui/ui/demos/dropdown-menu/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/dropdown-menu/plain').then((m) => m.Plain),
    'radio-group': () => import('@nachui/ui/demos/dropdown-menu/radio-group').then((m) => m.RadioGroup),
  },
  empty: {
    default: () => import('@nachui/ui/demos/empty/default').then((m) => m.Default),
    outline: () => import('@nachui/ui/demos/empty/outline').then((m) => m.Outline),
    plain: () => import('@nachui/ui/demos/empty/plain').then((m) => m.Plain),
  },
  field: {
    default: () => import('@nachui/ui/demos/field/default').then((m) => m.Default),
    fieldset: () => import('@nachui/ui/demos/field/fieldset').then((m) => m.Fieldset),
    horizontal: () => import('@nachui/ui/demos/field/horizontal').then((m) => m.Horizontal),
    plain: () => import('@nachui/ui/demos/field/plain').then((m) => m.Plain),
    'with-error': () => import('@nachui/ui/demos/field/with-error').then((m) => m.WithError),
  },
  'file-tree': {
    default: () => import('@nachui/ui/demos/file-tree/default').then((m) => m.Default),
  },
  'file-upload': {
    avatar: () => import('@nachui/ui/demos/file-upload/avatar').then((m) => m.Avatar),
    compact: () => import('@nachui/ui/demos/file-upload/compact').then((m) => m.Compact),
    default: () => import('@nachui/ui/demos/file-upload/default').then((m) => m.Default),
    images: () => import('@nachui/ui/demos/file-upload/images').then((m) => m.Images),
    multiple: () => import('@nachui/ui/demos/file-upload/multiple').then((m) => m.Multiple),
    plain: () => import('@nachui/ui/demos/file-upload/plain').then((m) => m.Plain),
    'upload-progress': () => import('@nachui/ui/demos/file-upload/upload-progress').then((m) => m.UploadProgress),
  },
  flex: {
    default: () => import('@nachui/ui/demos/flex/default').then((m) => m.Default),
  },
  form: {
    default: () => import('@nachui/ui/demos/form/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/form/plain').then((m) => m.Plain),
    'server-errors': () => import('@nachui/ui/demos/form/server-errors').then((m) => m.ServerErrors),
  },
  frame: {
    default: () => import('@nachui/ui/demos/frame/default').then((m) => m.Default),
    nested: () => import('@nachui/ui/demos/frame/nested').then((m) => m.Nested),
    plain: () => import('@nachui/ui/demos/frame/plain').then((m) => m.Plain),
    stacked: () => import('@nachui/ui/demos/frame/stacked').then((m) => m.Stacked),
  },
  grid: {
    default: () => import('@nachui/ui/demos/grid/default').then((m) => m.Default),
  },
  'hover-card': {
    default: () => import('@nachui/ui/demos/hover-card/default').then((m) => m.Default),
    'link-preview': () => import('@nachui/ui/demos/hover-card/link-preview').then((m) => m.LinkPreview),
  },
  'icon-tile': {
    default: () => import('@nachui/ui/demos/icon-tile/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/icon-tile/plain').then((m) => m.Plain),
    radius: () => import('@nachui/ui/demos/icon-tile/radius').then((m) => m.Radius),
    sizes: () => import('@nachui/ui/demos/icon-tile/sizes').then((m) => m.Sizes),
    text: () => import('@nachui/ui/demos/icon-tile/text').then((m) => m.Text),
    tones: () => import('@nachui/ui/demos/icon-tile/tones').then((m) => m.Tones),
    variants: () => import('@nachui/ui/demos/icon-tile/variants').then((m) => m.Variants),
  },
  'inline-citation': {
    default: () => import('@nachui/ui/demos/inline-citation/default').then((m) => m.Default),
  },
  input: {
    default: () => import('@nachui/ui/demos/input/default').then((m) => m.Default),
    disabled: () => import('@nachui/ui/demos/input/disabled').then((m) => m.Disabled),
    plain: () => import('@nachui/ui/demos/input/plain').then((m) => m.Plain),
    sizes: () => import('@nachui/ui/demos/input/sizes').then((m) => m.Sizes),
    'with-error': () => import('@nachui/ui/demos/input/with-error').then((m) => m.WithError),
    'with-icon': () => import('@nachui/ui/demos/input/with-icon').then((m) => m.WithIcon),
    'with-label': () => import('@nachui/ui/demos/input/with-label').then((m) => m.WithLabel),
  },
  'input-otp': {
    alphanumeric: () => import('@nachui/ui/demos/input-otp/alphanumeric').then((m) => m.Alphanumeric),
    default: () => import('@nachui/ui/demos/input-otp/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/input-otp/plain').then((m) => m.Plain),
  },
  kbd: {
    default: () => import('@nachui/ui/demos/kbd/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/kbd/plain').then((m) => m.Plain),
    sizes: () => import('@nachui/ui/demos/kbd/sizes').then((m) => m.Sizes),
    variants: () => import('@nachui/ui/demos/kbd/variants').then((m) => m.Variants),
    'with-group': () => import('@nachui/ui/demos/kbd/with-group').then((m) => m.WithGroup),
  },
  label: {
    default: () => import('@nachui/ui/demos/label/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/label/plain').then((m) => m.Plain),
    required: () => import('@nachui/ui/demos/label/required').then((m) => m.Required),
  },
  menubar: {
    default: () => import('@nachui/ui/demos/menubar/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/menubar/plain').then((m) => m.Plain),
  },
  message: {
    default: () => import('@nachui/ui/demos/message/default').then((m) => m.Default),
    grouped: () => import('@nachui/ui/demos/message/grouped').then((m) => m.Grouped),
    plain: () => import('@nachui/ui/demos/message/plain').then((m) => m.Plain),
  },
  'model-selector': {
    default: () => import('@nachui/ui/demos/model-selector/default').then((m) => m.Default),
    'in-prompt-input': () => import('@nachui/ui/demos/model-selector/in-prompt-input').then((m) => m.InPromptInput),
  },
  'navigation-menu': {
    badges: () => import('@nachui/ui/demos/navigation-menu/badges').then((m) => m.Badges),
    default: () => import('@nachui/ui/demos/navigation-menu/default').then((m) => m.Default),
    plain: () => import('@nachui/ui/demos/navigation-menu/plain').then((m) => m.Plain),
  },
  'number-field': {
    currency: () => import('@nachui/ui/demos/number-field/currency').then((m) => m.Currency),
    default: () => import('@nachui/ui/demos/number-field/default').then((m) => m.Default),
    percent: () => import('@nachui/ui/demos/number-field/percent').then((m) => m.Percent),
    plain: () => import('@nachui/ui/demos/number-field/plain').then((m) => m.Plain),
  },
  pagination: {
    compact: () => import('@nachui/ui/demos/pagination/compact').then((m) => m.Compact),
    default: () => import('@nachui/ui/demos/pagination/default').then((m) => m.Default),
  },
  plan: {
    default: () => import('@nachui/ui/demos/plan/default').then((m) => m.Default),
    live: () => import('@nachui/ui/demos/plan/live').then((m) => m.Live),
    statuses: () => import('@nachui/ui/demos/plan/statuses').then((m) => m.Statuses),
  },
  popover: {
    default: () => import('@nachui/ui/demos/popover/default').then((m) => m.Default),
  },
  progress: {
    default: () => import('@nachui/ui/demos/progress/default').then((m) => m.Default),
    indeterminate: () => import('@nachui/ui/demos/progress/indeterminate').then((m) => m.Indeterminate),
    'with-value': () => import('@nachui/ui/demos/progress/with-value').then((m) => m.WithValue),
  },
  'prompt-input': {
    attachments: () => import('@nachui/ui/demos/prompt-input/attachments').then((m) => m.Attachments),
    default: () => import('@nachui/ui/demos/prompt-input/default').then((m) => m.Default),
    statuses: () => import('@nachui/ui/demos/prompt-input/statuses').then((m) => m.Statuses),
  },
  queue: {
    default: () => import('@nachui/ui/demos/queue/default').then((m) => m.Default),
  },
  radio: {
    default: () => import('@nachui/ui/demos/radio/default').then((m) => m.Default),
    disabled: () => import('@nachui/ui/demos/radio/disabled').then((m) => m.Disabled),
    'with-label': () => import('@nachui/ui/demos/radio/with-label').then((m) => m.WithLabel),
  },
  rating: {
    'custom-icon': () => import('@nachui/ui/demos/rating/custom-icon').then((m) => m.CustomIcon),
    default: () => import('@nachui/ui/demos/rating/default').then((m) => m.Default),
    half: () => import('@nachui/ui/demos/rating/half').then((m) => m.Half),
    'read-only': () => import('@nachui/ui/demos/rating/read-only').then((m) => m.ReadOnly),
    sizes: () => import('@nachui/ui/demos/rating/sizes').then((m) => m.Sizes),
  },
  reasoning: {
    default: () => import('@nachui/ui/demos/reasoning/default').then((m) => m.Default),
    streaming: () => import('@nachui/ui/demos/reasoning/streaming').then((m) => m.Streaming),
  },
  resizable: {
    default: () => import('@nachui/ui/demos/resizable/default').then((m) => m.Default),
    nested: () => import('@nachui/ui/demos/resizable/nested').then((m) => m.Nested),
    vertical: () => import('@nachui/ui/demos/resizable/vertical').then((m) => m.Vertical),
  },
  response: {
    default: () => import('@nachui/ui/demos/response/default').then((m) => m.Default),
    streaming: () => import('@nachui/ui/demos/response/streaming').then((m) => m.Streaming),
  },
  'scroll-area': {
    both: () => import('@nachui/ui/demos/scroll-area/both').then((m) => m.Both),
    default: () => import('@nachui/ui/demos/scroll-area/default').then((m) => m.Default),
    horizontal: () => import('@nachui/ui/demos/scroll-area/horizontal').then((m) => m.Horizontal),
  },
  section: {
    backgrounds: () => import('@nachui/ui/demos/section/backgrounds').then((m) => m.Backgrounds),
    centered: () => import('@nachui/ui/demos/section/centered').then((m) => m.Centered),
    default: () => import('@nachui/ui/demos/section/default').then((m) => m.Default),
  },
  select: {
    default: () => import('@nachui/ui/demos/select/default').then((m) => m.Default),
    'grouped-items': () => import('@nachui/ui/demos/select/grouped-items').then((m) => m.GroupedItems),
  },
  separator: {
    default: () => import('@nachui/ui/demos/separator/default').then((m) => m.Default),
    'with-label': () => import('@nachui/ui/demos/separator/with-label').then((m) => m.WithLabel),
  },
  sheet: {
    default: () => import('@nachui/ui/demos/sheet/default').then((m) => m.Default),
    sides: () => import('@nachui/ui/demos/sheet/sides').then((m) => m.Sides),
    sizes: () => import('@nachui/ui/demos/sheet/sizes').then((m) => m.Sizes),
  },
  shimmer: {
    default: () => import('@nachui/ui/demos/shimmer/default').then((m) => m.Default),
    sizes: () => import('@nachui/ui/demos/shimmer/sizes').then((m) => m.Sizes),
  },
  sidebar: {
    default: () => import('@nachui/ui/demos/sidebar/default').then((m) => m.Default),
    icon: () => import('@nachui/ui/demos/sidebar/icon').then((m) => m.Icon),
  },
  skeleton: {
    card: () => import('@nachui/ui/demos/skeleton/card').then((m) => m.Card),
    default: () => import('@nachui/ui/demos/skeleton/default').then((m) => m.Default),
  },
  slider: {
    default: () => import('@nachui/ui/demos/slider/default').then((m) => m.Default),
    range: () => import('@nachui/ui/demos/slider/range').then((m) => m.Range),
    vertical: () => import('@nachui/ui/demos/slider/vertical').then((m) => m.Vertical),
  },
  sources: {
    default: () => import('@nachui/ui/demos/sources/default').then((m) => m.Default),
    open: () => import('@nachui/ui/demos/sources/open').then((m) => m.Open),
  },
  spacer: {
    default: () => import('@nachui/ui/demos/spacer/default').then((m) => m.Default),
    fixed: () => import('@nachui/ui/demos/spacer/fixed').then((m) => m.Fixed),
  },
  spinner: {
    default: () => import('@nachui/ui/demos/spinner/default').then((m) => m.Default),
    sizes: () => import('@nachui/ui/demos/spinner/sizes').then((m) => m.Sizes),
    variants: () => import('@nachui/ui/demos/spinner/variants').then((m) => m.Variants),
  },
  split: {
    default: () => import('@nachui/ui/demos/split/default').then((m) => m.Default),
    ratios: () => import('@nachui/ui/demos/split/ratios').then((m) => m.Ratios),
    reverse: () => import('@nachui/ui/demos/split/reverse').then((m) => m.Reverse),
  },
  sprite: {
    default: () => import('@nachui/ui/demos/sprite/default').then((m) => m.Default),
    parts: () => import('@nachui/ui/demos/sprite/parts').then((m) => m.Parts),
    seeds: () => import('@nachui/ui/demos/sprite/seeds').then((m) => m.Seeds),
    states: () => import('@nachui/ui/demos/sprite/states').then((m) => m.States),
  },
  stack: {
    default: () => import('@nachui/ui/demos/stack/default').then((m) => m.Default),
  },
  'stack-trace': {
    default: () => import('@nachui/ui/demos/stack-trace/default').then((m) => m.Default),
  },
  subagent: {
    default: () => import('@nachui/ui/demos/subagent/default').then((m) => m.Default),
    statuses: () => import('@nachui/ui/demos/subagent/statuses').then((m) => m.Statuses),
  },
  suggestion: {
    default: () => import('@nachui/ui/demos/suggestion/default').then((m) => m.Default),
    variants: () => import('@nachui/ui/demos/suggestion/variants').then((m) => m.Variants),
  },
  'swipe-item': {
    default: () => import('@nachui/ui/demos/swipe-item/default').then((m) => m.Default),
  },
  switch: {
    default: () => import('@nachui/ui/demos/switch/default').then((m) => m.Default),
    disabled: () => import('@nachui/ui/demos/switch/disabled').then((m) => m.Disabled),
    'with-label': () => import('@nachui/ui/demos/switch/with-label').then((m) => m.WithLabel),
  },
  table: {
    compact: () => import('@nachui/ui/demos/table/compact').then((m) => m.Compact),
    default: () => import('@nachui/ui/demos/table/default').then((m) => m.Default),
    striped: () => import('@nachui/ui/demos/table/striped').then((m) => m.Striped),
    'with-actions': () => import('@nachui/ui/demos/table/with-actions').then((m) => m.WithActions),
  },
  tabs: {
    default: () => import('@nachui/ui/demos/tabs/default').then((m) => m.Default),
    horizontal: () => import('@nachui/ui/demos/tabs/horizontal').then((m) => m.Horizontal),
    'in-card': () => import('@nachui/ui/demos/tabs/in-card').then((m) => m.InCard),
    many: () => import('@nachui/ui/demos/tabs/many').then((m) => m.Many),
    segmented: () => import('@nachui/ui/demos/tabs/segmented').then((m) => m.Segmented),
    vertical: () => import('@nachui/ui/demos/tabs/vertical').then((m) => m.Vertical),
  },
  task: {
    default: () => import('@nachui/ui/demos/task/default').then((m) => m.Default),
    statuses: () => import('@nachui/ui/demos/task/statuses').then((m) => m.Statuses),
  },
  terminal: {
    default: () => import('@nachui/ui/demos/terminal/default').then((m) => m.Default),
    streaming: () => import('@nachui/ui/demos/terminal/streaming').then((m) => m.Streaming),
  },
  'test-results': {
    default: () => import('@nachui/ui/demos/test-results/default').then((m) => m.Default),
  },
  textarea: {
    'auto-resize': () => import('@nachui/ui/demos/textarea/auto-resize').then((m) => m.AutoResize),
    default: () => import('@nachui/ui/demos/textarea/default').then((m) => m.Default),
    'with-count': () => import('@nachui/ui/demos/textarea/with-count').then((m) => m.WithCount),
    'with-error': () => import('@nachui/ui/demos/textarea/with-error').then((m) => m.WithError),
    'with-label': () => import('@nachui/ui/demos/textarea/with-label').then((m) => m.WithLabel),
  },
  timeline: {
    alternate: () => import('@nachui/ui/demos/timeline/alternate').then((m) => m.Alternate),
    default: () => import('@nachui/ui/demos/timeline/default').then((m) => m.Default),
    horizontal: () => import('@nachui/ui/demos/timeline/horizontal').then((m) => m.Horizontal),
    icons: () => import('@nachui/ui/demos/timeline/icons').then((m) => m.Icons),
    'left-dates': () => import('@nachui/ui/demos/timeline/left-dates').then((m) => m.LeftDates),
  },
  toast: {
    default: () => import('@nachui/ui/demos/toast/default').then((m) => m.Default),
    positions: () => import('@nachui/ui/demos/toast/positions').then((m) => m.Positions),
    variants: () => import('@nachui/ui/demos/toast/variants').then((m) => m.Variants),
    'with-action': () => import('@nachui/ui/demos/toast/with-action').then((m) => m.WithAction),
  },
  toggle: {
    default: () => import('@nachui/ui/demos/toggle/default').then((m) => m.Default),
    'with-text': () => import('@nachui/ui/demos/toggle/with-text').then((m) => m.WithText),
  },
  'toggle-group': {
    default: () => import('@nachui/ui/demos/toggle-group/default').then((m) => m.Default),
    multiple: () => import('@nachui/ui/demos/toggle-group/multiple').then((m) => m.Multiple),
    outline: () => import('@nachui/ui/demos/toggle-group/outline').then((m) => m.Outline),
  },
  tool: {
    approval: () => import('@nachui/ui/demos/tool/approval').then((m) => m.Approval),
    default: () => import('@nachui/ui/demos/tool/default').then((m) => m.Default),
    statuses: () => import('@nachui/ui/demos/tool/statuses').then((m) => m.Statuses),
  },
  toolbar: {
    default: () => import('@nachui/ui/demos/toolbar/default').then((m) => m.Default),
  },
  tooltip: {
    default: () => import('@nachui/ui/demos/tooltip/default').then((m) => m.Default),
    positions: () => import('@nachui/ui/demos/tooltip/positions').then((m) => m.Positions),
  },
  tree: {
    default: () => import('@nachui/ui/demos/tree/default').then((m) => m.Default),
    icons: () => import('@nachui/ui/demos/tree/icons').then((m) => m.Icons),
    lines: () => import('@nachui/ui/demos/tree/lines').then((m) => m.Lines),
    'plus-minus': () => import('@nachui/ui/demos/tree/plus-minus').then((m) => m.PlusMinus),
  },
  typography: {
    'custom-tag': () => import('@nachui/ui/demos/typography/custom-tag').then((m) => m.CustomTag),
    default: () => import('@nachui/ui/demos/typography/default').then((m) => m.Default),
    headings: () => import('@nachui/ui/demos/typography/headings').then((m) => m.Headings),
    'lead-muted': () => import('@nachui/ui/demos/typography/lead-muted').then((m) => m.LeadMuted),
  },
};
