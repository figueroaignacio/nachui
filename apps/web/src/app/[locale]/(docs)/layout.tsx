import { ChatLauncher } from '@/features/chat/ui/chat-launcher';
import { DocsIsland } from '@/features/docs/components/docs-island';
import { Sidebar } from '@/features/docs/components/sidebar';
import { Grid } from '@repo/ui/layout/grid';

/** The docs and the catalog share one layout, so the sidebar stays between them. */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Grid
        columns="1"
        gap="3"
        data-docs-grid
        className="relative pt-6 pb-32 lg:grid-cols-[19rem_minmax(0,1fr)] lg:pb-36"
      >
        <Sidebar />
        {children}
      </Grid>
      <ChatLauncher />
      <DocsIsland />
    </>
  );
}
