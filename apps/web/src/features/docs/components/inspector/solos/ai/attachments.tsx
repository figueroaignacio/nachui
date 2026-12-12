'use client';

import { Attachments, type AttachmentData } from '@repo/ui/ai/attachments';

import { choice, defineSolo } from '../define';

const FILES: AttachmentData[] = [
  { id: '1', filename: 'design-system.pdf', mediaType: 'application/pdf', size: 248320 },
  { id: '2', filename: 'registry.ts', mediaType: 'text/typescript', size: 12480 },
  { id: '3', filename: 'notes.md', mediaType: 'text/markdown', size: 3120 },
];

export default defineSolo({
  name: 'Attachments',
  scope: { Attachments },
  children: '…',
  controls: { variant: choice(['grid', 'inline', 'list'], 'grid') },
  render: ({ variant }) => (
    <div className="w-[28rem]">
      <Attachments variant={variant}>
        {FILES.map((file) => (
          <Attachments.Item key={file.id} data={file} onRemove={() => {}}>
            <Attachments.Preview />
            <Attachments.Info />
            <Attachments.Remove />
          </Attachments.Item>
        ))}
      </Attachments>
    </div>
  ),
});
