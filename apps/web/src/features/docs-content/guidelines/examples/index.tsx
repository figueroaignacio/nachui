'use client';

import dynamic from 'next/dynamic';

export const BannerAppWide = dynamic(() => import('./feedback').then((m) => m.BannerAppWide));
export const BannerLocalTip = dynamic(() => import('./feedback').then((m) => m.BannerLocalTip));
export const CalloutInContext = dynamic(() => import('./feedback').then((m) => m.CalloutInContext));
export const EmptyDeadEnd = dynamic(() => import('./feedback').then((m) => m.EmptyDeadEnd));
export const EmptyWithNextStep = dynamic(() =>
  import('./feedback').then((m) => m.EmptyWithNextStep),
);
export const InlineFieldError = dynamic(() => import('./feedback').then((m) => m.InlineFieldError));
export const ToastFieldError = dynamic(() => import('./feedback').then((m) => m.ToastFieldError));
export const UndoOnlyInToast = dynamic(() => import('./feedback').then((m) => m.UndoOnlyInToast));
export const UndoWithFallback = dynamic(() => import('./feedback').then((m) => m.UndoWithFallback));
export const FooterCompetingActions = dynamic(() =>
  import('./forms').then((m) => m.FooterCompetingActions),
);
export const FooterOneAction = dynamic(() => import('./forms').then((m) => m.FooterOneAction));
export const FormWithSummary = dynamic(() => import('./forms').then((m) => m.FormWithSummary));
export const PlaceholderAsLabel = dynamic(() =>
  import('./forms').then((m) => m.PlaceholderAsLabel),
);
export const VisibleLabel = dynamic(() => import('./forms').then((m) => m.VisibleLabel));
export const DropdownForActions = dynamic(() =>
  import('./navigation').then((m) => m.DropdownForActions),
);
export const DropdownForPages = dynamic(() =>
  import('./navigation').then((m) => m.DropdownForPages),
);
export const TabsForSiteSections = dynamic(() =>
  import('./navigation').then((m) => m.TabsForSiteSections),
);
export const TabsForViews = dynamic(() => import('./navigation').then((m) => m.TabsForViews));
export const AlertDialogReversible = dynamic(() =>
  import('./overlays').then((m) => m.AlertDialogReversible),
);
export const ConfirmIrreversible = dynamic(() =>
  import('./overlays').then((m) => m.ConfirmIrreversible),
);
export const DisabledReasonTooltip = dynamic(() =>
  import('./overlays').then((m) => m.DisabledReasonTooltip),
);
export const DisabledReasonVisible = dynamic(() =>
  import('./overlays').then((m) => m.DisabledReasonVisible),
);
export const PopoverLongForm = dynamic(() => import('./overlays').then((m) => m.PopoverLongForm));
export const PopoverShortTask = dynamic(() => import('./overlays').then((m) => m.PopoverShortTask));
export const NumberFieldSeats = dynamic(() =>
  import('./selection').then((m) => m.NumberFieldSeats),
);
export const RadioPlans = dynamic(() => import('./selection').then((m) => m.RadioPlans));
export const SelectPlans = dynamic(() => import('./selection').then((m) => m.SelectPlans));
export const SliderSeats = dynamic(() => import('./selection').then((m) => m.SliderSeats));
export const SwitchAppliesNow = dynamic(() =>
  import('./selection').then((m) => m.SwitchAppliesNow),
);
export const SwitchWaitsForSave = dynamic(() =>
  import('./selection').then((m) => m.SwitchWaitsForSave),
);
export const GenericButtons = dynamic(() => import('./writing').then((m) => m.GenericButtons));
export const HardcodedFormat = dynamic(() => import('./writing').then((m) => m.HardcodedFormat));
export const HelpfulError = dynamic(() => import('./writing').then((m) => m.HelpfulError));
export const IntlFormatted = dynamic(() => import('./writing').then((m) => m.IntlFormatted));
export const SpecificButtons = dynamic(() => import('./writing').then((m) => m.SpecificButtons));
export const StatusColorOnly = dynamic(() => import('./writing').then((m) => m.StatusColorOnly));
export const StatusWithText = dynamic(() => import('./writing').then((m) => m.StatusWithText));
export const VagueError = dynamic(() => import('./writing').then((m) => m.VagueError));
