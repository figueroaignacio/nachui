import dynamic from 'next/dynamic';

export const EXAMPLE_COMPONENTS: Record<string, Record<string, React.ComponentType>> = {
  accordion: {
    icons: dynamic(() => import('@nachui/ui/examples/accordion/icons').then((m) => m.Icons)),
  },
  avatar: {
    team: dynamic(() => import('@nachui/ui/examples/avatar/team').then((m) => m.Team)),
  },
  badge: {
    statuses: dynamic(() => import('@nachui/ui/examples/badge/statuses').then((m) => m.Statuses)),
  },
  bubble: {
    attachments: dynamic(() => import('@nachui/ui/examples/bubble/attachments').then((m) => m.Attachments)),
  },
  button: {
    toolbar: dynamic(() => import('@nachui/ui/examples/button/toolbar').then((m) => m.Toolbar)),
  },
  card: {
    stats: dynamic(() => import('@nachui/ui/examples/card/stats').then((m) => m.Stats)),
  },
  'context-menu': {
    'track-list': dynamic(() => import('@nachui/ui/examples/context-menu/track-list').then((m) => m.TrackList)),
  },
  dialog: {
    confirm: dynamic(() => import('@nachui/ui/examples/dialog/confirm').then((m) => m.Confirm)),
  },
  empty: {
    inbox: dynamic(() => import('@nachui/ui/examples/empty/inbox').then((m) => m.Inbox)),
  },
  'file-upload': {
    documents: dynamic(() => import('@nachui/ui/examples/file-upload/documents').then((m) => m.Documents)),
  },
  frame: {
    nested: dynamic(() => import('@nachui/ui/examples/frame/nested').then((m) => m.Nested)),
  },
  'icon-tile': {
    'feature-list': dynamic(() => import('@nachui/ui/examples/icon-tile/feature-list').then((m) => m.FeatureList)),
  },
  input: {
    'sign-in': dynamic(() => import('@nachui/ui/examples/input/sign-in').then((m) => m.SignIn)),
  },
  message: {
    assistant: dynamic(() => import('@nachui/ui/examples/message/assistant').then((m) => m.Assistant)),
  },
  pagination: {
    table: dynamic(() => import('@nachui/ui/examples/pagination/table').then((m) => m.Table)),
  },
  switch: {
    preferences: dynamic(() => import('@nachui/ui/examples/switch/preferences').then((m) => m.Preferences)),
  },
  tabs: {
    settings: dynamic(() => import('@nachui/ui/examples/tabs/settings').then((m) => m.Settings)),
  },
  timeline: {
    deployments: dynamic(() => import('@nachui/ui/examples/timeline/deployments').then((m) => m.Deployments)),
  },
};
