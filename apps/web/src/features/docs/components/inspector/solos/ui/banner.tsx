'use client';

import { Banner } from '@repo/ui/components/banner';

import { defineSolo, choice } from '../define';

export default defineSolo({
  name: 'Banner',
  scope: { Banner },
  children: '…',
  controls: { variant: choice(['default', 'info', 'warning', 'danger', 'success'], 'default') },
  render: ({ variant }) => (
    <Banner variant={variant} className="max-w-lg">
      <Banner.Content>
        <Banner.Title>Deploy previews are now free on every plan</Banner.Title>
        <Banner.Description>Every pull request gets its own preview URL.</Banner.Description>
      </Banner.Content>
      <Banner.Action href="#changelog">Read the changelog</Banner.Action>
    </Banner>
  ),
});
