'use client';

import { Card } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';

import { defineSolo, choice, flag } from '../define';

export default defineSolo({
  name: 'Card',
  scope: { Card, Button },
  children: '…',
  controls: { variant: choice(['default', 'outline', 'ghost'], 'default'), compact: flag() },
  render: ({ variant, compact }) => (
    <Card variant={variant} className="w-80">
      <Card.Header compact={compact}>
        <Card.Title>Production deploy</Card.Title>
        <Card.Description>web-app, commit 8f2c1ad on main</Card.Description>
      </Card.Header>
      <Card.Content compact={compact} className="text-muted-foreground text-sm">
        Built in 42 seconds by lucia@acmestudio.dev.
      </Card.Content>
      <Card.Footer compact={compact} align="end">
        <Button variant="secondary" size="sm">
          View logs
        </Button>
      </Card.Footer>
    </Card>
  ),
});
