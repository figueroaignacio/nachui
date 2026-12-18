import { components, db, eq, inArray, type ComponentFamily } from '@nachui/db';
import { COMPONENT_FAMILY } from '../packages/ui/src/lib/registry';

const APPLY = process.argv.includes('--apply');
const REVERT = process.argv.includes('--revert');
const PRUNE = process.argv.includes('--prune');

type Plan = {
  id: string;
  from: string;
  to: string;
  fromType: string | null;
  toType: ComponentFamily | null;
};

async function main() {
  const rows = await db.select().from(components);
  console.log(`Read ${rows.length} components.${REVERT ? '  (revert mode)' : ''}\n`);

  const plan: Plan[] = [];
  const skipped: string[] = [];
  const unknown: Array<{ id: string; slug: string }> = [];
  const duplicates: Array<{ id: string; slug: string }> = [];
  const existing = new Set(rows.map((row) => row.slug));

  for (const row of rows) {
    const qualified = row.slug.includes('/');

    if (REVERT) {
      if (!qualified) {
        skipped.push(row.slug);
        continue;
      }

      plan.push({
        id: row.id,
        from: row.slug,
        to: row.slug.split('/').pop() as string,
        fromType: row.type,
        toType: null,
      });
      continue;
    }

    if (qualified) {
      skipped.push(row.slug);
      continue;
    }

    const family = COMPONENT_FAMILY[row.slug as keyof typeof COMPONENT_FAMILY] as
      | ComponentFamily
      | undefined;

    if (!family) {
      unknown.push({ id: row.id, slug: row.slug });
      continue;
    }

    if (existing.has(`${family}/${row.slug}`)) {
      duplicates.push({ id: row.id, slug: row.slug });
      continue;
    }

    plan.push({
      id: row.id,
      from: row.slug,
      to: `${family}/${row.slug}`,
      fromType: row.type,
      toType: family,
    });
  }

  if (skipped.length > 0) {
    console.log(`Already in the target shape, skipping ${skipped.length}.\n`);
  }

  if (unknown.length > 0) {
    console.log(
      PRUNE
        ? 'No component on disk for these slugs, deleting them:'
        : 'No component on disk for these slugs, leaving them alone (pass --prune to delete):',
    );
    for (const row of unknown) console.log(`  ${row.slug}`);
    console.log('');
  }

  if (duplicates.length > 0) {
    console.log('Already synced under a qualified slug, deleting the bare duplicate:');
    for (const row of duplicates) console.log(`  ${row.slug}`);
    console.log('');
  }

  const deletions = [...duplicates, ...(PRUNE ? unknown : [])];

  if (plan.length === 0 && deletions.length === 0) {
    console.log('Nothing to do.');
    return;
  }

  if (plan.length > 0) console.log(`${plan.length} rows to rewrite:\n`);
  for (const entry of plan) {
    const typeChange =
      entry.toType && entry.fromType !== entry.toType
        ? `   type ${entry.fromType} -> ${entry.toType}`
        : '';
    console.log(`  ${entry.from.padEnd(24)} -> ${entry.to.padEnd(24)}${typeChange}`);
  }
  console.log('');

  if (!APPLY) {
    console.log('Dry run. Nothing was written. Re-run with --apply to commit these changes.');
    return;
  }

  let done = 0;
  for (const entry of plan) {
    await db
      .update(components)
      .set({
        slug: entry.to,
        ...(entry.toType ? { type: entry.toType } : {}),
        updatedAt: new Date(),
      })
      .where(eq(components.id, entry.id));
    done++;
  }

  if (deletions.length > 0) {
    await db.delete(components).where(
      inArray(
        components.id,
        deletions.map((row) => row.id),
      ),
    );
  }

  console.log(`Applied ${done} updates and ${deletions.length} deletions.`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
