'use client';

import { CodeBlock } from '@nachui/ui/ai/code-block';
import { Button } from '@nachui/ui/components/button';
import { Dialog } from '@nachui/ui/components/dialog';
import { Input } from '@nachui/ui/components/input';
import { Label } from '@nachui/ui/components/label';
import { Select } from '@nachui/ui/components/select';
import { Tabs } from '@nachui/ui/components/tabs';
import { DownloadIcon } from '@nachui/ui/icons/download';
import * as React from 'react';
import { GithubMark } from '@/features/shell/github-mark';
import { pill } from '@/features/shell/pill';
import { ApiError, connectReposUrl, signInUrl, studioApi } from '@/lib/api';
import { COPY, count } from '@/lib/copy';
import type { ProjectFiles, Repo } from '@/lib/types';
import { ErrorDetails } from './error-details';
import { installCommand } from './install-command';

type PullRequestState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'done'; url: string; repo: string; skipped: string[] }
  | { status: 'error'; message: string };

function PullRequestTab({
  projectId,
  hasRepoAccess,
  broken,
  connectFailed,
}: {
  projectId: string;
  hasRepoAccess: boolean;
  broken: string | null;
  connectFailed: boolean;
}) {
  const [repos, setRepos] = React.useState<Repo[] | null>(null);
  const [reposFailed, setReposFailed] = React.useState(false);
  const [needsAccess, setNeedsAccess] = React.useState(!hasRepoAccess);
  const [repo, setRepo] = React.useState('');
  const [base, setBase] = React.useState('');
  const [baseDir, setBaseDir] = React.useState('src');
  const [state, setState] = React.useState<PullRequestState>({ status: 'idle' });

  React.useEffect(() => {
    if (!hasRepoAccess) return;
    studioApi.repos().then(
      (list) => {
        setRepos(list);
        const first = list[0];
        if (first) {
          setRepo(first.fullName);
          setBase(first.defaultBranch);
        }
      },
      (error: unknown) => {
        if (error instanceof ApiError && error.code === 'repo_access') setNeedsAccess(true);
        else {
          setRepos([]);
          setReposFailed(true);
        }
      },
    );
  }, [hasRepoAccess]);

  if (needsAccess) {
    return (
      <div className="flex flex-col items-start gap-3 py-2">
        <p className="text-muted-strong text-sm leading-relaxed">
          To open a pull request, Studio needs access to your repositories. GitHub asks once, and
          you can revoke it from Settings.
        </p>
        {connectFailed ? (
          <p role="alert" className="text-destructive-text text-sm">
            {COPY.repos.notConnectedHere}
          </p>
        ) : null}
        <a
          href={connectReposUrl(`/p/${projectId}?export=pr`)}
          className={pill({ variant: 'outline' })}
        >
          <GithubMark size={16} />
          {COPY.repos.connect}
        </a>
      </div>
    );
  }

  if (state.status === 'done') {
    return (
      <div className="flex flex-col gap-3 py-2">
        <p role="status" className="text-sm">
          Pull request opened in {state.repo}.
        </p>
        <a href={state.url} target="_blank" rel="noreferrer" className={pill()}>
          View pull request on GitHub
        </a>
        {state.skipped.length > 0 ? (
          <p className="text-muted-foreground text-xs leading-relaxed">
            Left as they are, because the repository already has them: {state.skipped.join(', ')}.
          </p>
        ) : null}
      </div>
    );
  }

  const selectedRepo = repos?.find((item) => item.fullName === repo);

  return (
    <form
      className="flex flex-col gap-4 py-1"
      onSubmit={async (event) => {
        event.preventDefault();
        setState({ status: 'sending' });
        try {
          const result = await studioApi.pullRequest(projectId, { repo, base, baseDir });
          setState({ status: 'done', url: result.url, repo, skipped: result.skipped });
        } catch (error) {
          if (error instanceof ApiError && error.code === 'repo_access') setNeedsAccess(true);
          setState({
            status: 'error',
            message:
              error instanceof ApiError && error.status < 500 && error.status !== 429
                ? error.message
                : COPY.exportDialog.failed,
          });
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="export-repo">Repository</Label>
          <Select
            value={repo}
            onValueChange={(value) => {
              setRepo(value);
              const match = repos?.find((item) => item.fullName === value);
              if (match) setBase(match.defaultBranch);
            }}
            disabled={!repos || repos.length === 0}
          >
            <Select.Trigger
              id="export-repo"
              placeholder={
                repos === null
                  ? COPY.loading.repositories
                  : reposFailed
                    ? COPY.exportDialog.reposFailed
                    : COPY.exportDialog.noRepos
              }
            />
            <Select.Content>
              {(repos ?? []).map((item) => (
                <Select.Item key={item.fullName} value={item.fullName}>
                  {item.fullName}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <Input
          id="export-base"
          label="Into branch"
          value={base}
          onChange={(event) => setBase(event.target.value)}
          placeholder={selectedRepo?.defaultBranch ?? 'main'}
          className="font-mono"
        />
      </div>
      <Input
        id="export-dir"
        label="Source folder"
        description="Where components/, lib/ and screens/ go. Use the same folder as the NachUI CLI."
        value={baseDir}
        onChange={(event) => setBaseDir(event.target.value)}
        className="font-mono"
      />
      {broken ? (
        <div role="alert" className="flex flex-col gap-2">
          <p className="text-destructive-text text-sm">{COPY.exportDialog.broken}</p>
          <ErrorDetails details={broken} />
        </div>
      ) : null}
      {reposFailed ? (
        <p role="alert" className="text-destructive-text text-sm">
          {COPY.exportDialog.reposFailed}
        </p>
      ) : null}
      {state.status === 'error' ? (
        <p role="alert" className="text-destructive-text text-sm">
          {state.message}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button
          type="submit"
          loading={state.status === 'sending'}
          disabled={!repo || !base || Boolean(broken)}
        >
          <GithubMark size={15} />
          {state.status === 'sending' ? COPY.loading.openingPullRequest : 'Open pull request'}
        </Button>
      </div>
    </form>
  );
}

function downloadFile(path: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = path.split('/').pop() ?? 'screen.tsx';
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportDialog({
  projectId,
  projectName,
  version,
  files,
  hasRepoAccess,
  broken,
  connectFailed = false,
  open,
  onOpenChange,
  defaultTab = 'cli',
  signedIn = true,
}: {
  projectId: string;
  projectName: string;
  version: number;
  files: ProjectFiles;
  hasRepoAccess: boolean;
  broken: string | null;
  connectFailed?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'cli' | 'files' | 'pr';
  signedIn?: boolean;
}) {
  const command = installCommand(files);
  const paths = Object.keys(files).sort();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content className="max-w-xl">
        <Dialog.Header>
          <Dialog.Title>Export {projectName}</Dialog.Title>
          <Dialog.Description>
            Version {version} · {count(paths.length, 'file', 'files')} of yours
          </Dialog.Description>
        </Dialog.Header>
        <Tabs variant="segmented" defaultValue={defaultTab} size="sm" className="min-w-0">
          <Tabs.List className="w-full">
            <Tabs.Trigger value="cli">CLI</Tabs.Trigger>
            <Tabs.Trigger value="files">Files</Tabs.Trigger>
            <Tabs.Trigger value="pr">Pull request</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="cli" className="flex flex-col gap-3 pt-3">
            <p className="text-muted-strong text-sm">
              1. Add the NachUI components it uses to your project.
            </p>
            {command ? (
              <CodeBlock code={command} language="bash">
                <CodeBlock.CopyButton copyLabel="Copy command" />
                <CodeBlock.Content label="Install command" className="pe-12" />
              </CodeBlock>
            ) : (
              <p className="text-muted-foreground text-sm">
                This project doesn't use any NachUI components yet.
              </p>
            )}
            <p className="text-muted-strong text-sm">
              2. Copy the screen into{' '}
              <code className="bg-muted rounded-sm px-1 font-mono text-xs">src/screens/</code>, from
              the Files tab.
            </p>
          </Tabs.Content>
          <Tabs.Content value="files" className="flex flex-col gap-2 pt-3">
            {paths.map((path) => (
              <div
                key={path}
                className="border-border flex items-center gap-2 rounded-lg border px-3 py-2"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-xs">{path}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`Download ${path}`}
                  onClick={() => downloadFile(path, files[path] ?? '')}
                >
                  <DownloadIcon size={15} />
                </Button>
              </div>
            ))}
          </Tabs.Content>
          <Tabs.Content value="pr" className="pt-3">
            {signedIn ? (
              <PullRequestTab
                projectId={projectId}
                hasRepoAccess={hasRepoAccess}
                broken={broken}
                connectFailed={connectFailed}
              />
            ) : (
              <div className="flex flex-col items-start gap-3 py-2">
                <p className="text-muted-strong text-sm leading-relaxed">
                  Sign in with GitHub to open pull requests with your own projects.
                </p>
                <a href={signInUrl('/')} className={pill({ variant: 'outline' })}>
                  <GithubMark size={16} />
                  Continue with GitHub
                </a>
              </div>
            )}
          </Tabs.Content>
        </Tabs>
      </Dialog.Content>
    </Dialog>
  );
}
