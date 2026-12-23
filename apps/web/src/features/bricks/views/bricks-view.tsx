import { BricksHero } from '@/features/bricks/components/bricks-hero';
import { BRICK_CATEGORIES } from '@/features/bricks/lib/bricks-registry';
import { Link } from '@/i18n/navigation';
import { IconTile } from '@nachui/ui/components/icon-tile';
import { Typography } from '@nachui/ui/components/typography';
import { ArrowRightIcon } from '@nachui/ui/icons/arrow-right';
import { Flex } from '@nachui/ui/layout/flex';
import { Grid } from '@nachui/ui/layout/grid';
import { Stack } from '@nachui/ui/layout/stack';

export function BricksView() {
  return (
    <div className="bg-background relative min-h-svh overflow-hidden pb-16">
      <BricksHero />
      <Grid columns="1" gap="4" className="md:grid-cols-2 lg:grid-cols-3">
        {BRICK_CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/bricks/${category.slug}`}
            className="group bg-card hover:bg-hover-layer relative overflow-hidden rounded-lg shadow-sm transition-all duration-300"
          >
            <Stack className="justify-between p-5">
              <Stack gap="4">
                <IconTile
                  size="lg"
                  className="bg-surface-muted rounded-md text-lg font-bold shadow-sm"
                >
                  {category.name.charAt(0)}
                </IconTile>
                <div>
                  <Typography
                    variant="h3"
                    className="text-foreground text-lg font-semibold tracking-tight"
                  >
                    {category.name}
                  </Typography>
                  <Typography
                    variant="p"
                    className="text-muted-foreground mt-2 line-clamp-2 text-sm leading-relaxed"
                  >
                    {category.description}
                  </Typography>
                </div>
              </Stack>
              <Flex align="center" className="mt-6 text-sm font-medium">
                <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                  {category.bricks.length} {category.bricks.length === 1 ? 'brick' : 'bricks'}
                </span>
                <span className="text-foreground ml-auto -translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                  <ArrowRightIcon size={16} />
                </span>
              </Flex>
            </Stack>
          </Link>
        ))}
      </Grid>
    </div>
  );
}
