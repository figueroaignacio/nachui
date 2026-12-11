import { ChatLauncher } from '@/features/chat/ui/chat-launcher';
import { DocsIsland } from '@/features/docs/components/docs-island';
import { Sidebar } from '@/features/docs/components/sidebar';
import { getSidebarPreviews } from '@/features/docs/lib/sidebar-previews';
import { ContentRepository } from '@/lib/content-repository';
import { Grid } from '@repo/ui/layout/grid';

interface DocsLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function DocsLayout({ children, params }: DocsLayoutProps) {
  const { locale } = await params;
  const previews = getSidebarPreviews(ContentRepository.getDocs(), locale);

  return (
    <>
      <Grid
        columns="1"
        gap="3"
        data-docs-grid
        className="relative pt-6 pb-32 lg:grid-cols-[19rem_minmax(0,1fr)] lg:pb-36"
      >
        <Sidebar previews={previews} />
        {children}
      </Grid>
      <ChatLauncher />
      <DocsIsland />
    </>
  );
}
