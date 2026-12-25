'use client';

import { useChat } from '@ai-sdk/react';
import { Button } from '@nachui/ui/components/button';
import { Callout } from '@nachui/ui/components/callout';
import { Skeleton } from '@nachui/ui/components/skeleton';
import { DefaultChatTransport, type UIMessage } from 'ai';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { clearPendingPrompt, readPendingPrompt } from '@/features/shell/pending-prompt';
import { pill } from '@/features/shell/pill';
import { useProjects } from '@/features/shell/projects-store';
import { useSession } from '@/features/shell/session';
import { chatUrl, studioApi } from '@/lib/api';
import { COPY, limitBody, limitTitle } from '@/lib/copy';
import type { Project, StudioModel } from '@/lib/types';
import { readChatError } from './chat-error';
import { ChatThread } from './chat-thread';
import { Composer } from './composer';
import { ErrorDetails } from './error-details';
import { ExportDialog } from './export-dialog';
import { liveFiles } from './live-files';
import { useProject } from './use-project';
import { ExportButton, WorkspaceHeader } from './workspace-header';
import { WorkspaceLayout } from './workspace-layout';

function Loaded({ project, reload }: { project: Project; reload: () => Promise<Project | null> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, usage, refreshUsage } = useSession();
  const { refresh: refreshProjects, setLiveId } = useProjects();
  const [pending] = React.useState(() =>
    project.messages.length === 0 ? readPendingPrompt(project.id) : null,
  );
  const [model, setModel] = React.useState<StudioModel>(pending?.model ?? 'flash');
  const [name, setName] = React.useState(project.name);
  const [exportOpen, setExportOpen] = React.useState(searchParams.get('export') === 'pr');
  const [notice, setNotice] = React.useState<{ tone: 'error' | 'status'; text: string } | null>(
    null,
  );
  const [restoring, setRestoring] = React.useState(false);
  const started = React.useRef(false);

  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: chatUrl(project.id),
        credentials: 'include',
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: {
            message: messages.at(-1),
            model: (body as { model?: StudioModel } | undefined)?.model,
          },
        }),
      }),
    [project.id],
  );

  const { messages, sendMessage, regenerate, status, stop, error, clearError } = useChat<UIMessage>(
    {
      id: project.id,
      messages: project.messages,
      transport,
      onFinish: () => {
        void reload();
        refreshUsage();
        refreshProjects();
      },
      onError: () => {
        void reload();
        refreshUsage();
        refreshProjects();
      },
    },
  );

  const send = React.useCallback(
    (text: string, chosen: StudioModel = model) => {
      clearError();
      setNotice(null);
      void sendMessage({ text }, { body: { model: chosen } });
    },
    [clearError, model, sendMessage],
  );

  const sendAgain = () => {
    clearError();
    void regenerate({ body: { model } });
  };

  React.useEffect(() => {
    if (started.current || !pending) return;
    started.current = true;
    clearPendingPrompt(project.id);
    send(pending.text, pending.model);
  }, [pending, project.id, send]);

  const failure = readChatError(error);
  React.useEffect(() => {
    if (failure?.kind === 'auth') router.replace(`/login?next=/p/${project.id}`);
  }, [failure?.kind, project.id, router]);

  const running = status === 'submitted' || status === 'streaming';
  React.useEffect(() => {
    setLiveId(running ? project.id : null);
    return () => setLiveId(null);
  }, [project.id, running, setLiveId]);
  const files = React.useMemo(
    () => (running ? liveFiles(project.files, messages.at(-1)) : project.files),
    [messages, project.files, running],
  );
  const outOfGenerations = usage !== null && usage.used >= usage.limit;

  const restore = async (version: number) => {
    setRestoring(true);
    setNotice({ tone: 'status', text: COPY.loading.restoring });
    try {
      const result = await studioApi.restore(project.id, version);
      await reload();
      refreshProjects();
      setNotice({ tone: 'status', text: COPY.workspace.restored(version, result.version) });
    } catch {
      setNotice({ tone: 'error', text: COPY.workspace.restoreFailed });
    } finally {
      setRestoring(false);
    }
  };

  const rename = async (next: string) => {
    setName(next);
    setNotice(null);
    try {
      await studioApi.rename(project.id, next);
      refreshProjects();
    } catch {
      setName(project.name);
      setNotice({ tone: 'error', text: COPY.workspace.renameFailed });
    }
  };

  return (
    <>
      <WorkspaceLayout
        files={files}
        busy={running}
        onFix={
          running || outOfGenerations
            ? undefined
            : (report) => send(`${COPY.chat.fixPrompt}\n\n${report}`)
        }
        fixUnavailable={outOfGenerations ? COPY.preview.outOfGenerations : undefined}
        actions={
          <ExportButton
            onClick={() => setExportOpen(true)}
            disabled={project.version === 0}
            disabledReason={COPY.workspace.exportLocked}
          />
        }
        header={(end) => (
          <WorkspaceHeader
            name={name}
            version={project.version}
            versions={project.versions}
            onRename={(next) => void rename(next)}
            onRestore={running || restoring ? undefined : (version) => void restore(version)}
            restoreLocked={running ? COPY.workspace.versionsLocked : undefined}
            end={end}
          />
        )}
        chat={
          <>
            <ChatThread
              messages={messages}
              versions={project.versions}
              currentVersion={project.version}
              running={running}
              waiting={status === 'submitted'}
              onRestore={restoring ? undefined : (version) => void restore(version)}
              footer={
                failure && failure.kind !== 'auth' ? (
                  <Callout
                    variant={failure.kind === 'limit' ? 'warning' : 'destructive'}
                    role="alert"
                  >
                    <Callout.Title>{failure.title}</Callout.Title>
                    <Callout.Content className="flex flex-col items-start gap-2">
                      <span>{failure.message}</span>
                      {failure.retry && !outOfGenerations ? (
                        <Button variant="outline" size="sm" onClick={sendAgain}>
                          {COPY.chat.sendAgain}
                        </Button>
                      ) : null}
                    </Callout.Content>
                  </Callout>
                ) : project.lastError && !running ? (
                  <Callout variant="warning">
                    <Callout.Title>{COPY.versionError.title}</Callout.Title>
                    <Callout.Content className="flex flex-col items-start gap-2">
                      <span>{COPY.versionError.body}</span>
                      <ErrorDetails details={project.lastError} />
                    </Callout.Content>
                  </Callout>
                ) : null
              }
            />
            <div className="flex flex-col gap-2 p-3 pt-0">
              {notice ? (
                <p
                  role={notice.tone === 'error' ? 'alert' : 'status'}
                  className={
                    notice.tone === 'error'
                      ? 'text-destructive-text text-sm'
                      : 'text-muted-foreground text-sm'
                  }
                >
                  {notice.text}
                </p>
              ) : null}
              <Composer
                status={status === 'error' ? 'error' : status}
                model={model}
                onModelChange={setModel}
                onSend={(text) => send(text)}
                onStop={() => void stop()}
                disabled={outOfGenerations}
                placeholder={
                  project.version === 0 && messages.length === 0
                    ? COPY.workspace.describePlaceholder
                    : COPY.workspace.changePlaceholder
                }
              />
              <p
                role={outOfGenerations ? 'status' : undefined}
                className="text-muted-foreground text-center text-[11px]"
              >
                {outOfGenerations
                  ? `${limitTitle(usage?.limit)}. ${limitBody(usage?.resetsAt)}`
                  : COPY.workspace.rules}
              </p>
            </div>
          </>
        }
      />
      <ExportDialog
        projectId={project.id}
        projectName={name}
        version={project.version}
        files={project.files}
        hasRepoAccess={user.hasRepoAccess}
        broken={project.lastError}
        connectFailed={searchParams.has('repos')}
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultTab={searchParams.get('export') === 'pr' ? 'pr' : 'cli'}
      />
    </>
  );
}

export function ProjectWorkspace({ id }: { id: string }) {
  const { project, error, reload } = useProject(id);

  if (error === 'not-found') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-sm font-medium">{COPY.workspace.notFoundTitle}</h1>
          <p className="text-muted-strong text-sm">{COPY.workspace.notFoundBody}</p>
        </div>
        <Link href="/projects" className={pill({ variant: 'outline', size: 'sm' })}>
          {COPY.workspace.backToProjects}
        </Link>
      </div>
    );
  }

  if (error === 'failed' && !project) {
    return (
      <div
        role="alert"
        className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p className="text-muted-foreground text-sm">{COPY.workspace.loadFailed}</p>
        <Button variant="outline" size="sm" onClick={() => void reload()}>
          {COPY.workspace.tryAgain}
        </Button>
      </div>
    );
  }

  if (!project) {
    return (
      <div
        aria-busy="true"
        aria-label={COPY.loading.project}
        className="grid h-full lg:grid-cols-[440px_1fr]"
      >
        <div className="border-border flex flex-col border-e">
          <div className="border-border flex h-12 items-center gap-3 border-b px-3">
            <Skeleton className="size-7 rounded-md" />
            <Skeleton className="h-4 w-36" />
          </div>
          <div className="flex flex-col gap-3 p-4">
            <Skeleton className="ms-auto h-10 w-3/4 rounded-md" />
            <Skeleton className="h-28 rounded-lg" />
          </div>
        </div>
        <div className="bg-surface-muted hidden p-5 lg:block">
          <Skeleton className="size-full rounded-lg" />
        </div>
      </div>
    );
  }

  return <Loaded project={project} reload={reload} />;
}
