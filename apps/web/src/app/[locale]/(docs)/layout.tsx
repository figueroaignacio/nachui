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
