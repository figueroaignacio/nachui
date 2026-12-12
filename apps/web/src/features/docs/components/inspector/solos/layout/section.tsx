'use client';

import { Button } from '@repo/ui/components/button';
import { Section } from '@repo/ui/layout/section';

import { choice, defineSolo } from '../define';

export default defineSolo({
  name: 'Section',
  scope: { Button, Section },
  children: '…',
  controls: {
    size: choice(['sm', 'md', 'lg', 'xl'], 'sm'),
    background: choice(['default', 'muted', 'card', 'primary', 'inverted'], 'card'),
    align: choice(['start', 'center'], 'start'),
  },
  render: ({ size, background, align }) => (
    <Section size={size} background={background} className="w-[36rem] rounded-lg">
      <Section.Header align={align}>
        <Section.Eyebrow>Platform</Section.Eyebrow>
        <Section.Title>Ship from a pull request</Section.Title>
        <Section.Description>Everything between git push and production.</Section.Description>
        <Section.Actions>
          <Button size="sm">Start deploying</Button>
        </Section.Actions>
      </Section.Header>
    </Section>
  ),
});
