const plural = new Intl.PluralRules('en-US');
const numbers = new Intl.NumberFormat('en-US');
const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

export const MESSAGE_MAX_CHARS = 8_000;

/** A number with its noun, through the plural rules: "1 line", "2 lines". */
export function count(value: number, one: string, other: string): string {
  return `${numbers.format(value)} ${plural.select(value) === 'one' ? one : other}`;
}

/** The time the daily generations come back, in the reader's own time zone. */
export function resetTime(iso: string | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
}

export function generationsLeft(left: number): string {
  return `${count(left, 'generation', 'generations')} left today`;
}

export function limitTitle(limit: number | undefined): string {
  if (limit === undefined || limit <= 0) return "You've used all your generations for today";
  return plural.select(limit) === 'one'
    ? "You've used your generation for today"
    : `You've used all ${numbers.format(limit)} generations for today`;
}

export function limitBody(resetsAt: string | undefined): string {
  const time = resetTime(resetsAt);
  const when = time ? `More are available at ${time}.` : 'More are available tomorrow.';
  return `${when} Your projects and versions are all here.`;
}

export function resetsLabel(resetsAt: string | undefined): string {
  const time = resetTime(resetsAt);
  return time ? `Resets at ${time}.` : 'Resets once a day.';
}

/** "5 minutes ago", "yesterday", or the date once it is more than a week old. */
export function relativeTime(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const elapsed = Math.abs(seconds);
  if (elapsed < 60) return relative.format(0, 'second');
  if (elapsed < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (elapsed < 86_400) return relative.format(Math.round(seconds / 3600), 'hour');
  if (elapsed < 7 * 86_400) return relative.format(Math.round(seconds / 86_400), 'day');
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const TOOL_LABELS: Record<string, string> = {
  setPlan: 'Plan',
  listComponents: 'List components',
  getComponentCode: 'Read component',
  searchKnowledgeBase: 'Search docs',
  readFile: 'Read file',
  writeFile: 'Write file',
  deleteFile: 'Delete file',
  runChecks: 'Run checks',
};

/** The plain name of an agent tool, for the steps shown in the chat. */
export function toolLabel(name: string): string {
  const known = TOOL_LABELS[name];
  if (known) return known;
  const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const COPY = {
  loading: {
    studio: 'Loading Studio…',
    project: 'Loading project…',
    projects: 'Loading projects…',
    repositories: 'Loading repositories…',
    thinking: 'Thinking…',
    buildingPreview: 'Building preview…',
    updatingPreview: 'Updating preview…',
    waitingForFile: 'Waiting for the first file…',
    creatingProject: 'Creating project…',
    openingPullRequest: 'Opening pull request…',
    generating: 'Building…',
    restoring: 'Restoring version…',
    disconnecting: 'Disconnecting repositories…',
    deletingAccount: 'Deleting account…',
  },
  chat: {
    stoppedTitle: 'Studio stopped before finishing',
    stoppedBody: "Your project wasn't changed. Send your message again.",
    busyTitle: 'Too many messages in a row',
    busyBody: "Your project wasn't changed. Wait a minute and send your message again.",
    notSentTitle: 'Message not sent',
    tooLong: `Messages can be up to ${numbers.format(MESSAGE_MAX_CHARS)} characters. Shorten yours and send it again.`,
    sendAgain: 'Send again',
    fixPrompt: 'Fix this preview error:',
  },
  versionError: {
    title: 'This version has errors',
    body: 'Studio can fix it in a new version. Your current version stays as it is.',
    showDetails: 'Show details',
    hideDetails: 'Hide details',
  },
  preview: {
    errorTitle: "The preview didn't render",
    errorBody: 'Studio can fix it in a new version. Your current version stays as it is.',
    fix: 'Fix with Studio',
    hide: 'Hide error',
    showDetails: 'Show details',
    hideDetails: 'Hide details',
    empty: 'The screen shows up here as soon as the first file is written.',
    outOfGenerations: 'Fix with Studio is back when your generations reset.',
  },
  tool: {
    notWritten: 'Not written',
    failed: 'This step failed. Studio will try another way or explain in its reply.',
  },
  workspace: {
    notFoundTitle: 'Project not found',
    notFoundBody: 'It may have been deleted or belong to another account.',
    backToProjects: 'Back to projects',
    loadFailed: "The project didn't load. Check your connection and try again.",
    tryAgain: 'Try again',
    renameFailed: "The name wasn't saved. Try again.",
    restoreFailed: "The version wasn't restored. Try again.",
    restored: (from: number, to: number) => `Restored v${from} as v${to}.`,
    versionsLocked: 'Versions unlock when Studio finishes building.',
    exportLocked: 'Export opens once Studio has built the first version.',
    renameLabel: (name: string) => `Rename ${name}`,
    describePlaceholder: 'Describe the screen',
    changePlaceholder: 'Ask for a change',
    rules: 'Only NachUI components. Checked before every version.',
  },
  projects: {
    loadFailed: "Your projects didn't load. Check your connection and try again.",
    sidebarEmpty: 'Your projects show up here.',
  },
  repos: {
    connect: 'Connect repositories',
    disconnect: 'Disconnect repositories',
    notConnectedHere: "Repositories weren't connected. Select Connect repositories to try again.",
    disconnectFailed: "Repositories weren't disconnected. Try again.",
  },
  exportDialog: {
    failed: "The pull request wasn't opened. Your settings are kept. Try again in a few minutes.",
    noRepos: 'No repositories you can push to',
    reposFailed: "Your repositories didn't load. Close this and open Export again.",
    broken:
      "This version has errors, so it can't be opened as a pull request yet. Ask Studio to fix them first.",
  },
  account: {
    deleteFailed: "Your account wasn't deleted. Try again in a few minutes.",
  },
  session: {
    unreachable:
      "Studio can't connect right now. Your projects are safe. Try again in a few minutes.",
    notSetUp: "Studio isn't set up on this server yet.",
  },
} as const;
