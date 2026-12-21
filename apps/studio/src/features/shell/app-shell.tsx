'use client';

import { Sidebar } from '@nachui/ui/components/sidebar';
import { cn } from '@nachui/ui/lib/cn';
import * as React from 'react';
import { PageSkeleton } from './page-skeleton';
import { ProjectsProvider } from './projects-store';
import { SessionProvider } from './session';
import { StudioSidebar } from './studio-sidebar';

export function AppShell({
  children,
  sidebarOpen = true,
  fixed = false,
}: {
  children: React.ReactNode;
  sidebarOpen?: boolean;
  fixed?: boolean;
}) {
  return (
    <SessionProvider fallback={<PageSkeleton sidebarOpen={sidebarOpen} />}>
      <ProjectsProvider>
        <Sidebar.Provider defaultOpen={sidebarOpen} shortcut="mod+b" className="h-dvh min-h-0">
          <StudioSidebar />
          <Sidebar.Inset
            as="div"
            className={cn(
              'max-md:bg-background min-h-0 max-md:m-0 max-md:rounded-none max-md:shadow-none',
              fixed ? 'overflow-hidden' : 'overflow-y-auto',
            )}
          >
            {children}
          </Sidebar.Inset>
        </Sidebar.Provider>
      </ProjectsProvider>
    </SessionProvider>
  );
}

export function MobileBar({ title }: { title: string }) {
  return (
    <div className="border-border bg-background/90 sticky top-0 z-20 flex h-12 items-center gap-2 border-b px-2 backdrop-blur md:hidden">
      <Sidebar.Trigger className="size-10" />
      <span className="truncate text-sm font-medium">{title}</span>
    </div>
  );
}
