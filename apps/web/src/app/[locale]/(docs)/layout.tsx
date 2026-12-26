import { ChatLauncher } from '@/features/chat/components/chat-launcher';
import { DocsIsland } from '@/features/navigation/components/docs-island';
import { Sidebar } from '@/features/navigation/components/sidebar';
import { Grid } from '@nachui/ui/layout/grid';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Grid
        columns="1"
        gap="3"
        data-docs-grid
        className="relative pt-6 pb-32 lg:grid-cols-[19rem_minmax(0,1fr)] lg:pb-2.5"
      >
        <Sidebar />
        <div data-docs-sheet className="relative min-w-0 lg:min-h-[calc(100svh-1.25rem)] lg:pb-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-25 hidden lg:block print:hidden"
          >
            <div className="docs-frame sticky top-2.5 h-[calc(100svh-1.25rem)] rounded-lg" />
          </div>
          {children}
        </div>
      </Grid>
      <ChatLauncher />
      <DocsIsland />
    </>
  );
}
