'use client';

import { Attachment } from '@repo/ui/components/attachment';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Attachment',
  scope: { Attachment },
  children: '…',
  controls: {
    variant: choice(['row', 'card', 'chip'], 'row'),
    status: choice(['idle', 'uploading', 'done', 'error'], 'idle'),
  },
  render: ({ variant, status }) => (
    <Attachment variant={variant} status={status} className="w-80">
      <Attachment.Preview type="application/pdf" name="q3-board-deck.pdf" />
      <Attachment.Content>
        <Attachment.Name>q3-board-deck.pdf</Attachment.Name>
        <Attachment.Meta>
          <Attachment.Size bytes={4_820_000} />
        </Attachment.Meta>
      </Attachment.Content>
      <Attachment.Actions>
        <Attachment.Remove />
      </Attachment.Actions>
    </Attachment>
  ),
});
