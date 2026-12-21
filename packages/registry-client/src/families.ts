import families from '@nachui/ui/families.json';

export const ELEMENT_FAMILIES: ReadonlySet<string> = new Set(
  families.families.map((family) => family.id),
);

export const SUPPORT_FAMILIES: ReadonlySet<string> = new Set(families.supportFamilies);

export const FAMILY_DIRS: Readonly<Record<string, string>> = Object.fromEntries([
  ...families.families.map((family) => [family.id, family.installDir]),
  ['icons', families.iconsDir.replace(/^src\//, '')],
  ...families.supportFamilies.map((family) => [family, family]),
]);
