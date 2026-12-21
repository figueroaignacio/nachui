import { fromRepoRoot } from '@/lib/repo-root';
import families from '@nachui/ui/families.json';
import { COMPONENT_REGISTRY, DEMO_REGISTRY } from '@nachui/ui/registry';
import fs from 'fs';

type ComponentCodeResult = {
  code: string | null;
  filePath: string | null;
  error?: string;
};

const IMPORT_DIRS = [
  ...families.families.map((family) => family.codeDir.replace(/^src\//, '')),
  families.iconsDir.replace(/^src\//, ''),
];
const FAMILY_IMPORT = new RegExp(`from (['"])\\.\\./\\.\\./(${IMPORT_DIRS.join('|')})/`, 'g');
const LIB_IMPORT = new RegExp(`from (['"])\\.\\./\\.\\./${families.libDir}/`, 'g');

export function rewriteDemoImports(code: string): string {
  return code.replaceAll(FAMILY_IMPORT, 'from $1@/$2/').replaceAll(LIB_IMPORT, 'from $1@/lib/');
}

export async function getComponentSourceCode(componentName: string): Promise<ComponentCodeResult> {
  const componentPath = COMPONENT_REGISTRY[componentName as keyof typeof COMPONENT_REGISTRY];

  if (!componentPath) {
    return {
      code: null,
      filePath: null,
      error: `Component "${componentName}" not found in registry.`,
    };
  }

  const filePath = fromRepoRoot(componentPath);

  try {
    const code = await fs.promises.readFile(filePath, 'utf-8');
    return { code, filePath: componentPath };
  } catch (error) {
    console.error('❌ Error reading component file:', error);
    return {
      code: null,
      filePath: componentPath,
      error: 'Error reading the component file.',
    };
  }
}

export async function getDemoCode(
  componentName: string,
  demoName: string,
): Promise<ComponentCodeResult> {
  const componentDemos = DEMO_REGISTRY[componentName as keyof typeof DEMO_REGISTRY];

  if (!componentDemos) {
    return {
      code: null,
      filePath: null,
      error: `No demos found for component "${componentName}".`,
    };
  }

  const demoPath = componentDemos[demoName as keyof typeof componentDemos];

  if (!demoPath) {
    return {
      code: null,
      filePath: null,
      error: `Demo "${demoName}" not found for component "${componentName}".`,
    };
  }

  const filePath = fromRepoRoot(demoPath);

  try {
    const code = rewriteDemoImports(await fs.promises.readFile(filePath, 'utf-8'));
    return { code, filePath: demoPath };
  } catch (error) {
    console.error('❌ Error reading demo file:', error);
    return {
      code: null,
      filePath: demoPath,
      error: 'Error reading the demo file.',
    };
  }
}
