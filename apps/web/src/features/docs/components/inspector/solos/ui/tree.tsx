'use client';

import { Tree } from '@repo/ui/components/tree';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Tree',
  scope: { Tree },
  children: '…',
  controls: { toggleIcon: choice(['chevron', 'plus-minus'], 'chevron'), showLines: flag() },
  render: ({ toggleIcon, showLines }) => (
    <Tree
      label="Files"
      defaultExpanded={['src', 'src/components']}
      toggleIcon={toggleIcon}
      showLines={showLines}
      className="w-64"
    >
      <Tree.Item value="src" label="src">
        <Tree.Item value="src/components" label="components">
          <Tree.Item value="src/components/button.tsx" label="button.tsx" />
          <Tree.Item value="src/components/card.tsx" label="card.tsx" />
        </Tree.Item>
        <Tree.Item value="src/index.ts" label="index.ts" />
      </Tree.Item>
      <Tree.Item value="package.json" label="package.json" />
    </Tree>
  ),
});
